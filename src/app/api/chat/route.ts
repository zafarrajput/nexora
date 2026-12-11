import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function detectLanguage(text: string): string {
  if (/[\u0600-\u06FF]/.test(text)) return 'Urdu/Arabic script';
  if (/[\u0900-\u097F]/.test(text)) return 'Hindi script';
  if (/\b(muje|mujhe|btao|batao|kya|kaise|kyun|krna|karna|hai|hain|nahi|nhi|mera|meri|apna|pareshani|madad|acha|theek|salam|assalam)\b/i.test(text)) {
    return 'Roman Urdu (write strictly in natural Roman Urdu using English letters, e.g. "Ji bilkul, bataiye...")';
  }
  return 'the exact same language the user wrote in';
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = String(body.message || '').trim();
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

    if (!message) {
      return NextResponse.json({ ok: false, error: 'Message is required.' }, { status: 400 });
    }

    const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const srvKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    const db = supaUrl && srvKey ? createClient(supaUrl, srvKey, { auth: { persistSession: false } }) : null;

    // 1. Search NEXORA Self-Evolving Memory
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
          .limit(5);

        if (data && data.length > 0) {
          memoryContext = data.map((r) => `- ${r.topic_key}: ${r.learned_summary}`).join('\n');
        }
      }
    }

    const targetLang = detectLanguage(message);
    const systemPrompt = `You are NEXORA AI — a warm, intelligent, multilingual personal AI assistant. CRITICAL RULE: Always reply in ${targetLang}. Match the user's exact language, tone, and script naturally. Never repeat generic canned templates. Give direct, helpful, conversational answers.\n\nRelevant NEXORA Memory:\n${memoryContext || 'General creator, business, life, and technical intelligence.'}`;

    let reply = '';
    const openaiKey = process.env.OPENAI_API_KEY;
    const groqKey = process.env.GROQ_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    // 2A. Primary configured LLM keys (Gemini / Groq / OpenAI)
    if (geminiKey) {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\nConversation:\n${history.map((m: { role: string; content: string }) => `${m.role}: ${m.content}`).join('\n')}\nuser: ${message}` }] }],
        }),
      });
      const data = await res.json();
      reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    } else if (groqKey) {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${groqKey}`, 'Content-Type': 'application/json' },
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
      reply = data?.choices?.[0]?.message?.content || '';
    } else if (openaiKey) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${openaiKey}`, 'Content-Type': 'application/json' },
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
      reply = data?.choices?.[0]?.message?.content || '';
    }

    // 2B. Free Zero-Key Multilingual AI Endpoint (works immediately without any paid API key!)
    if (!reply) {
      try {
        const freeRes = await fetch('https://text.pollinations.ai/openai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: 'openai',
            messages: [
              { role: 'system', content: systemPrompt },
              ...history.map((m: { role: string; content: string }) => ({ role: m.role, content: m.content })),
              { role: 'user', content: message },
            ],
          }),
        });
        if (freeRes.ok) {
          const freeData = await freeRes.json();
          reply = freeData?.choices?.[0]?.message?.content || '';
        }
      } catch {}
    }

    // 2C. Smart Language-Aware Fallback if network is restricted
    if (!reply) {
      const isRomanUrdu = targetLang.startsWith('Roman Urdu');
      reply = isRomanUrdu
        ? `Ji bilkul! Apni baat ya sawal tafseel se likhein — main Roman Urdu, Urdu, English aur har zaban mein aap ki madad karne ke liye hazir hoon.`
        : `I'm here! Tell me what you'd like help with in any language, and I'll give you a direct answer.`;
    }

    // 3. Self-Evolve: Save real Q&A to Supabase
    if (db && message.length >= 6) {
      const topicKey = message.slice(0, 80).toLowerCase();
      await db.from('nexora_self_memory').upsert(
        {
          service_key: 'nexora_chat',
          topic_key: topicKey,
          learned_summary: reply.slice(0, 450),
          quality_score: 94.0,
          hit_count: 1,
        },
        { onConflict: 'service_key,topic_key' }
      );
    }

    return NextResponse.json({ ok: true, reply });
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Chat error' },
      { status: 500 }
    );
  }
}
