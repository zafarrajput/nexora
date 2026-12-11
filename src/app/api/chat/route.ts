import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = String(body.message || '').trim();
    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];

    if (!message) {
      return NextResponse.json({ ok: false, error: 'Message is required.' }, { status: 400 });
    }

    const systemPrompt =
      'You are NEXORA AI, a helpful personal assistant. Detect the exact language and dialect the user writes in (English, Roman Urdu, Roman Punjabi, Urdu script, Hindi, Arabic, etc.) and reply naturally in that exact same language and tone. Never mention language detection.';

    const groqKey = process.env.GROQ_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    let reply = '';

    if (groqKey) {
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
      reply = data?.choices?.[0]?.message?.content?.trim() || '';
    } else if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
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
      reply = data?.choices?.[0]?.message?.content?.trim() || '';
    }

    if (!reply) {
      return NextResponse.json({
        ok: true,
        reply:
          'NEXORA AI Engine is ready — add your free GROQ_API_KEY or GEMINI_API_KEY in Vercel Environment Variables to activate live multilingual replies.',
      });
    }

    const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const srvKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
    if (supaUrl && srvKey) {
      const db = createClient(supaUrl, srvKey, { auth: { persistSession: false } });
      void db.from('nexora_self_memory').delete().eq('service_key', 'nexora_chat');
    }

    return NextResponse.json({ ok: true, reply });
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Chat error' },
      { status: 500 }
    );
  }
}
