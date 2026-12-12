import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

export const runtime = 'nodejs';

type ServiceAccountJson = {
  client_email: string;
  private_key: string;
  project_id?: string;
  token_uri?: string;
};

type ChatMsg = { role: string; content: string };

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function getVertexAccessToken(sa: ServiceAccountJson): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const tokenUri = sa.token_uri || 'https://oauth2.googleapis.com/token';
  const header = toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = toBase64Url(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/cloud-platform',
      aud: tokenUri,
      iat: now,
      exp: now + 3600,
    })
  );
  const unsigned = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsigned);
  signer.end();
  const signature = toBase64Url(signer.sign(sa.private_key));
  const assertion = `${unsigned}.${signature}`;

  const res = await fetch(tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  const data = await res.json();
  if (!res.ok || !data?.access_token) {
    throw new Error(data?.error_description || data?.error || 'Vertex token failed');
  }
  return data.access_token as string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = String(body?.message || '').trim();
    const history: ChatMsg[] = Array.isArray(body?.history) ? body.history.slice(-12) : [];

    if (!message) {
      return NextResponse.json({ ok: false, error: 'Message is required' }, { status: 400 });
    }

    const systemPrompt =
      `You are NEXORA AI. Reply directly, accurately, and strictly match the user's language and script. If the user writes Roman Urdu (e.g., han g kya hal hain), reply in Roman Urdu using Latin letters only-never Devanagari or Hindi. If the user writes Urdu script, reply in Urdu script.`;
    const transcript = [
      ...history.map((m) => `${m.role === 'assistant' ? 'Assistant' : 'User'}: ${m.content}`),
      `User: ${message}`,
    ].join('\n');

    let reply = '';
    let provider = '';
    const errors: string[] = [];

    const groqKey = process.env.GROQ_API_KEY?.trim();
    const rawGeminiKey = process.env.GEMINI_API_KEY?.trim(); const geminiKey = rawGeminiKey && rawGeminiKey.length >= 30 ? rawGeminiKey : undefined;
    const openaiKey = process.env.OPENAI_API_KEY?.trim();
    const rawSa = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();

    if (!reply && groqKey) {
      try {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { Authorization: `Bearer ${groqKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: process.env.GROQ_MODEL?.trim() || 'openai/gpt-oss-120b',
            messages: [
              { role: 'system', content: systemPrompt },
              ...history.map((m) => ({
                role: m.role === 'assistant' ? 'assistant' : 'user',
                content: m.content,
              })),
              { role: 'user', content: message },
            ],
            temperature: 0.2,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          errors.push(`Groq: ${data?.error?.message || `HTTP ${res.status}`}`);
        } else {
          reply = data?.choices?.[0]?.message?.content?.trim() || '';
          if (reply) provider = 'groq';
        }
      } catch (e: unknown) {
        errors.push(`Groq: ${e instanceof Error ? e.message : 'failed'}`);
      }
    }

    if (!reply && geminiKey) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `${systemPrompt}\n\n${transcript}` }] }],
            }),
          }
        );
        const data = await res.json();
        if (!res.ok) {
          errors.push(`Gemini: ${data?.error?.message || `HTTP ${res.status}`}`);
        } else {
          reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
          if (reply) provider = 'gemini';
        }
      } catch (e: unknown) {
        errors.push(`Gemini: ${e instanceof Error ? e.message : 'failed'}`);
      }
    }

    if (!reply && openaiKey) {
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { Authorization: `Bearer ${openaiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              { role: 'system', content: systemPrompt },
              ...history.map((m) => ({
                role: m.role === 'assistant' ? 'assistant' : 'user',
                content: m.content,
              })),
              { role: 'user', content: message },
            ],
            temperature: 0.2,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          errors.push(`OpenAI: ${data?.error?.message || `HTTP ${res.status}`}`);
        } else {
          reply = data?.choices?.[0]?.message?.content?.trim() || '';
          if (reply) provider = 'openai';
        }
      } catch (e: unknown) {
        errors.push(`OpenAI: ${e instanceof Error ? e.message : 'failed'}`);
      }
    }

    if (!reply && rawSa) {
      try {
        const sa = JSON.parse(rawSa) as ServiceAccountJson;
        const projectId =
          process.env.GOOGLE_CLOUD_PROJECT ||
          process.env.VERTEX_PROJECT_ID || sa.project_id ||
          sa.project_id ||
          'summer-ranger-517421-n0';
        const location = process.env.GOOGLE_CLOUD_LOCATION || 'us-central1';
        const accessToken = await getVertexAccessToken(sa);
        const endpoint = `https://${location}-aiplatform.googleapis.com/v1/projects/${projectId}/locations/${location}/publishers/google/models/gemini-2.5-flash:generateContent`;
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
          errors.push(`Vertex: ${data?.error?.message || `HTTP ${res.status}`}`);
        } else {
          reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
          if (reply) provider = 'vertex';
        }
      } catch (e: unknown) {
        errors.push(`Vertex: ${e instanceof Error ? e.message : 'failed'}`);
      }
    }

    if (!reply) {
      return NextResponse.json(
        {
          ok: false,
          error: errors.length ? errors.join(' | ') : 'No AI provider configured',
        },
        { status: 502 }
      );
    }

    const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const srvKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (supaUrl && srvKey) {
      const db = createClient(supaUrl, srvKey, { auth: { persistSession: false } });
      void db.from('nexora_self_memory').insert({
        service_key: 'nexora_chat',
        provider,
        user_message: message,
        assistant_reply: reply,
      });
    }

    return NextResponse.json({ ok: true, provider, reply });
  } catch (e: unknown) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : 'Server error' },
      { status: 500 }
    );
  }
}
