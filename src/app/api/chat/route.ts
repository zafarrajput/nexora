import { NextRequest, NextResponse } from 'next/server';
import { createSign } from 'crypto';
import { createClient } from '@supabase/supabase-js';

type ServiceAccountJson = {
  client_email: string;
  private_key: string;
  project_id?: string;
  token_uri?: string;
};

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function getVertexAccessToken(sa: ServiceAccountJson): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64UrlEncode(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/cloud-platform',
      aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );
  const unsigned = `${header}.${claim}`;
  const signer = createSign('RSA-SHA256');
  signer.update(unsigned);
  const signature = base64UrlEncode(signer.sign(sa.private_key));
  const assertion = `${unsigned}.${signature}`;

  const res = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });

  const data = await res.json();
  if (!res.ok || !data?.access_token) {
    throw new Error(data?.error_description || data?.error || 'Failed to get Vertex token');
  }
  return String(data.access_token);
}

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

    const transcript = [
      ...history.map((m: { role: string; content: string }) => `${m.role}: ${m.content}`),
      `user: ${message}`,
    ].join('\n');

    let reply = '';
    let lastError = '';

    const rawSa = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
    if (rawSa) {
      try {
        const sa = JSON.parse(rawSa) as ServiceAccountJson;
        const projectId =
          process.env.GOOGLE_CLOUD_PROJECT ||
          process.env.VERTEX_PROJECT_ID ||
          sa.project_id ||
          'summer-ranger-517421-n0';
        const location = process.env.GOOGLE_CLOUD_LOCATION || 'us-central1';
        const accessToken = await getVertexAccessToken(sa);

        const endpoint = `https://${location}-aiplatform.googleapis.com/v1/projects/${projectId}/locations/${location}/publishers/google/models/gemini-2.0-flash:generateContent`;
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: transcript }] }],
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          lastError = data?.error?.message || `Vertex HTTP ${res.status}`;
        } else {
          reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
        }
      } catch (e: unknown) {
        lastError = e instanceof Error ? e.message : 'Vertex auth failed';
      }
    }

    const groqKey = process.env.GROQ_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    if (!reply && groqKey) {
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
    }

    if (!reply && geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemPrompt}\n\n${transcript}` }] }],
          }),
        }
      );
      const data = await res.json();
      reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    }

    if (!reply && openaiKey) {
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
        reply: lastError
          ? `NEXORA AI Vertex check: ${lastError}`
          : 'NEXORA AI Engine is ready — add GOOGLE_SERVICE_ACCOUNT_JSON (or GEMINI_API_KEY / GROQ_API_KEY) in Vercel Environment Variables.',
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
