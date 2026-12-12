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

function smartLocalReply(message: string): string {
  const t = message.toLowerCase();
  if (/[\u0600-\u06FF]/.test(message)) {
    if (t.includes("مائیک") || t.includes("آواز") || t.includes("ٹیسٹ")) {
      return "مائیک اور چیٹ ان پٹ بالکل کام کر رہا ہے۔ ابھی بیرونی AI کی ایکٹیو نہیں ہے، اس لیے میں مقامی موڈ میں جواب دے رہا ہوں۔";
    }
    return "میں NEXORA اسسٹنٹ ہوں۔ آپ کا پیغام موصول ہو گیا ہے؛ لائیو LLM کی جڑتے ہی مکمل تفصیلی جواب بھی شروع ہو جائے گا۔";
  }
  if (/[\u0400-\u04FF]/.test(message)) {
    return "Сообщение получено. NEXORA работает в локальном режиме до подключения внешнего ключа ИИ.";
  }
  if (/[\u4E00-\u9FFF]/.test(message)) {
    return "已收到消息。NEXORA 当前处于本地模式，接入外部 AI 密钥后将恢复完整在线回复。";
  }
  return "Message received. NEXORA is responding in local assistant mode until an active upstream LLM key is connected.";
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
  "You are NEXORA AI. Always reply strictly in the exact language and script of the user's latest message (any language). Never force Content HQ routing.";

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
      { reply: smartLocalReply(message), provider: "local_fallback", debugError: errors },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { reply: smartLocalReply(message || "hi"), provider: "local_fallback", debugError: [err?.message || "route_error"] },
      { status: 200 }
    );
  }
}
