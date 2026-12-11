import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

type LangMode = 'urdu_script' | 'hindi_script' | 'roman_ur_pa' | 'other';

function detectLang(text: string): LangMode {
  if (/[\u0600-\u06FF]/.test(text)) return 'urdu_script';
  if (/[\u0900-\u097F]/.test(text)) return 'hindi_script';
  if (
    /\b(ma|main|mein|na|gal|puchni|puchna|si|thi|thy|btao|batao|kya|kia|kaise|kyun|krna|karna|hai|hain|nhi|nahi|mera|meri|apna|pareshani|madad|acha|theek|salam|assalam|yar|yaar|ji|haan|ok|kahan|kab)\b/i.test(
      text
    )
  ) {
    return 'roman_ur_pa';
  }
  return 'other';
}

function buildSmartLocalReply(message: string, lang: LangMode): string {
  const clean = message.trim();
  const lower = clean.toLowerCase();

  if (lang === 'urdu_script') {
    if (/^(سلام|السلام|ہیلو|ہائے)/.test(clean)) {
      return 'وعلیکم السلام! بتائیے آج میں آپ کی کیا مدد کر سکتا ہوں؟';
    }
    return `جی بالکل، میں سن رہا ہوں۔ "${clean}" کے بارے میں تفصیل بتائیں تاکہ میں آپ کو سیدھا اور درست حل دے سکوں۔`;
  }

  if (lang === 'hindi_script') {
    if (/^(नमस्ते|हाय|हेलो)/.test(clean)) {
      return 'नमस्ते! बताइए आज मैं आपकी क्या मदद कर सकता हूँ?';
    }
    return `जी बिल्कुल, "${clean}" के बारे में थोड़ा और बताइए ताकि मैं सही जवाब दे सकूँ।`;
  }

  if (lang === 'roman_ur_pa') {
    if (/^(hi|hello|hey|salam|assalam|aoa)\b/i.test(lower)) {
      return 'Walaikum Assalam! Ji bilkul, bataiye aaj kya baat karni hai?';
    }
    if (/(gal|bt|baat).*(puch|pooch)|(puchni|puchna|btao|batao)/i.test(lower)) {
      return 'Han ji zaroor, bejhijhak puchein — kya baat karni hai?';
    }
    return `Ji bilkul, "${clean}" — thori si mazeed detail de dein taake main seedha aur theek jawab de sakoon.`;
  }

  if (/^(hi|hello|hey|yo)\b/i.test(lower)) {
    return 'Hey! What would you like to ask or work on?';
  }
  return `Got it — share a bit more context about "${clean}" and I'll give you a direct answer.`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = String(body.message || '').trim();
    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];

    if (!message) {
      return NextResponse.json({ ok: false, error: 'Message is required.' }, { status: 400 });
    }

    const lang = detectLang(message);
    const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const srvKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    const db = supaUrl && srvKey ? createClient(supaUrl, srvKey, { auth: { persistSession: false } }) : null;

    let memoryContext = '';
    if (db) {
      const keywords = message
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter((w) => w.length > 3)
        .slice(0, 4);

      if (keywords.length > 0) {
        const orFilter = keywords.map((k) => `topic_key.ilike.%${k}%,learned_summary.ilike.%${k}%`).join(',');
        const { data } = await db
          .from('nexora_self_memory')
          .select('topic_key, learned_summary')
          .or(orFilter)
          .limit(4);
        if (data && data.length > 0) {
          memoryContext = data.map((r) => `- ${r.topic_key}: ${r.learned_summary}`).join('\n');
        }
      }
    }

    const langInstruction =
      lang === 'urdu_script'
        ? 'Reply strictly in natural Urdu script.'
        : lang === 'hindi_script'
          ? 'Reply strictly in natural Hindi (Devanagari).'
          : lang === 'roman_ur_pa'
            ? 'Reply strictly in natural Roman Urdu/Punjabi using Latin letters (matching the user phrasing, e.g. "Han ji, bataiye..."). Do NOT reply in English unless the user asks for English.'
            : 'Reply strictly in the exact same language the user used.';

    const systemPrompt = `You are NEXORA AI. ${langInstruction} Be concise, natural, and directly helpful. Never use canned robotic templates.\n\nMemory:\n${memoryContext || 'None'}`;

    let reply = '';
    const geminiKey = process.env.GEMINI_API_KEY;
    const groqKey = process.env.GROQ_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);

    try {
      if (geminiKey) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `${systemPrompt}\n\n${history
                        .map((m: { role: string; content: string }) => `${m.role}: ${m.content}`)
                        .join('\n')}\nuser: ${message}`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        const data = await res.json();
        reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
      } else if (groqKey) {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { Authorization: `Bearer ${groqKey}`, 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [
              { role: 'system', content: systemPrompt },
              ...history.map((m: { role: string; content: string }) => ({ role: m.role, content: m.content })),
              { role: 'user', content: message },
            ],
          }),
        });
        const data = await res.json();
        reply = data?.choices?.[0]?.message?.content?.trim() || '';
      } else if (openaiKey) {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { Authorization: `Bearer ${openaiKey}`, 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              { role: 'system', content: systemPrompt },
              ...history.map((m: { role: string; content: string }) => ({ role: m.role, content: m.content })),
              { role: 'user', content: message },
            ],
          }),
        });
        const data = await res.json();
        reply = data?.choices?.[0]?.message?.content?.trim() || '';
      } else {
        const res = await fetch('https://text.pollinations.ai/openai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            model: 'openai',
            messages: [
              { role: 'system', content: systemPrompt },
              ...history.map((m: { role: string; content: string }) => ({ role: m.role, content: m.content })),
              { role: 'user', content: message },
            ],
          }),
        });
        if (res.ok) {
          const data = await res.json();
          reply = data?.choices?.[0]?.message?.content?.trim() || '';
        }
      }
    } catch {
      reply = '';
    } finally {
      clearTimeout(timer);
    }

    if (!reply) {
      reply = buildSmartLocalReply(message, lang);
    }

    if (db && message.length >= 6) {
      await db.from('nexora_self_memory').upsert(
        {
          service_key: 'nexora_chat',
          topic_key: message.slice(0, 80).toLowerCase(),
          learned_summary: reply.slice(0, 450),
          quality_score: 94.0,
          hit_count: 1,
        },
        { onConflict: 'service_key,topic_key' }
      );
    }

    return NextResponse.json({ ok: true, reply, lang });
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Chat error' },
      { status: 500 }
    );
  }
}
