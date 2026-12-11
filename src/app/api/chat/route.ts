import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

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

    // 1. Search NEXORA Self-Evolving Memory for relevant knowledge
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

    // 2. Generate intelligent reply via OpenAI / Groq / Gemini API if configured, or Smart NEXORA Brain synthesis
    let reply = '';
    const systemPrompt = `You are NEXORA AI — an autonomous, empathetic, practical personal AI advisor and growth strategist. Respond clearly in the user's language (English, Roman Urdu, or Urdu). Give actionable step-by-step solutions.\n\nRelevant NEXORA Memory:\n${memoryContext || 'General creator, business, tech, and life problem-solving intelligence.'}`;

    const openaiKey = process.env.OPENAI_API_KEY;
    const groqKey = process.env.GROQ_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    if (openaiKey) {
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
    } else if (geminiKey) {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\nUser: ${message}` }] }],
        }),
      });
      const data = await res.json();
      reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    }

    // Built-in autonomous fallback if no external LLM key is added yet
    if (!reply) {
      reply = memoryContext
        ? `NEXORA Brain Analysis for "${message}":\n\nBased on our live intelligence memory:\n${memoryContext}\n\nRecommended Action Plan:\n1. Break the goal into one clear daily milestone and execute consistently.\n2. Track real audience/customer feedback after each step.\n3. Use NEXORA's Creator HQ, Lead Engine, or Hermes Skills above to automate the execution.`
        : `I hear you — let's solve "${message}" step by step:\n\n1. **Clarify the Core Bottleneck:** Identify the single biggest blocker right now (time, traffic, cashflow, or technical setup).\n2. **Immediate 24-Hour Action:** Focus on one high-impact action you can finish today without waiting for perfection.\n3. **Automate & Scale:** Once the first result comes in, use NEXORA's built-in workflows to repeat it daily.\n\nTell me a bit more detail about your situation so I can tailor the exact steps for you.`;
    }

    // 3. Self-Evolve: Save new user query into nexora_self_memory
    if (db && message.length >= 8) {
      const topicKey = message.slice(0, 80).toLowerCase();
      await db.from('nexora_self_memory').upsert(
        {
          service_key: 'nexora_chat',
          topic_key: topicKey,
          learned_summary: reply.slice(0, 450),
          quality_score: 92.5,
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
