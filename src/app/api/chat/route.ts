import { NextResponse } from "next/server";
import crypto from "crypto";

export const runtime = "nodejs";

type ChatMsg = { role: "user" | "assistant"; content: string };

function base64Url(input: Buffer | string) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function isPlaceholderKey(val?: string) {
  if (!val) return true;
  const v = val.trim();
  if (v.length < 20) return true;
  return /^(your_|replace_|changeme|test|demo|todo|xxx)/i.test(v);
}

function detectLanguageReply(text: string): string {
  if (/[\u0600-\u06FF]/.test(text)) {
    return "معذرت، اس وقت AI سرور سے عارضی رابطہ نہیں ہو پا رہا۔ براہ کرم تھوڑی دیر بعد دوبارہ کوشش کریں یا API کی چیک کریں۔";
  }
  if (/[\u0400-\u04FF]/.test(text)) {
    return "Извините, сейчас нет связи с сервером ИИ. Повторите попытку позже.";
  }
  if (/[\u4E00-\u9FFF]/.test(text)) {
    return "抱歉，目前无法连接 AI 服务器，请稍后再试。";
  }
  return "Sorry, the AI upstream is temporarily unreachable right now. Please try again in a moment.";
}

async function getVertexAccessToken(saJson: string): Promise<{ token: string; projectId: string } | null> {
  try {
    const sa = JSON.parse(saJson);
    if (!sa.client_email || !sa.private_key || !sa.project_id) return null;
    const now = Math.floor(Date.now() / 1000);
    const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
    const claim = base64Url(
      JSON.stringify({
        iss: sa.client_email,
        scope: "https://www.googleapis.com/auth/cloud-platform",
        aud: "https://oauth2.googleapis.com/token",
        iat: now,
        exp: now + 3600,
      })
    );
    const signer = crypto.createSign("RSA-SHA256");
    signer.update(`${header}.${claim}`);
    signer.end();
    const signature = base64Url(signer.sign(sa.private_key));
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: `${header}.${claim}.${signature}`,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.access_token ? { token: data.access_token, projectId: sa.project_id } : null;
  } catch {
    return null;
  }
}

const SYSTEM_PROMPT =
  "You are NEXORA AI. Always reply strictly in the exact language and script of the user's latest message (any language, not limited to Urdu or English). Never force Content HQ routing.";

export async function POST(req: Request) {
  let message = "";
  try {
    const body = await req.json().catch(() => ({}));
    message = String(body?.message ?? body?.prompt ?? "").trim();
    const history: ChatMsg[] = Array.isArray(body?.history) ? body.history.slice(-8) : [];

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const errors: string[] = [];
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);

    try {
      const groqKey = process.env.GROQ_API_KEY?.trim();
      if (!isPlaceholderKey(groqKey)) {
        const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          signal: controller.signal,
          headers: { Authorization: `Bearer ${groqKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [{ role: "system", content: SYSTEM_PROMPT }, ...history, { role: "user", content: message }],
            temperature: 0.5,
          }),
        });
        const d = await r.json().catch(() => ({}));
        const reply = d?.choices?.[0]?.message?.content?.trim();
        if (r.ok && reply) return NextResponse.json({ reply, provider: "groq" });
        errors.push(`groq:${r.status}`);
      }

      const gemKey = process.env.GEMINI_API_KEY?.trim();
      if (!isPlaceholderKey(gemKey)) {
        const r = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(gemKey!)}`,
          {
            method: "POST",
            signal: controller.signal,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
              contents: [
                ...history.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
                { role: "user", parts: [{ text: message }] },
              ],
            }),
          }
        );
        const d = await r.json().catch(() => ({}));
        const reply = d?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (r.ok && reply) return NextResponse.json({ reply, provider: "gemini" });
        errors.push(`gemini:${r.status}`);
      }

      const saJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
      if (saJson) {
        const auth = await getVertexAccessToken(saJson);
        if (auth) {
          const loc = process.env.GOOGLE_CLOUD_LOCATION?.trim() || "us-central1";
          const url = `https://${loc}-aiplatform.googleapis.com/v1/projects/${auth.projectId}/locations/${loc}/publishers/google/models/gemini-2.5-flash:generateContent`;
          const r = await fetch(url, {
            method: "POST",
            signal: controller.signal,
            headers: { Authorization: `Bearer ${auth.token}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
              contents: [
                ...history.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
                { role: "user", parts: [{ text: message }] },
              ],
            }),
          });
          const d = await r.json().catch(() => ({}));
          const reply = d?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (r.ok && reply) return NextResponse.json({ reply, provider: "vertex" });
          errors.push(`vertex:${r.status}`);
        } else {
          errors.push("vertex:auth");
        }
      }
    } finally {
      clearTimeout(timer);
    }

    return NextResponse.json(
      {
        reply: detectLanguageReply(message),
        provider: "degraded",
        debugError: errors,
      },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      {
        reply: detectLanguageReply(message || "hi"),
        provider: "degraded",
        debugError: [err?.message || "route_error"],
      },
      { status: 200 }
    );
  }
}
