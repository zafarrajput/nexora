import { NextResponse } from "next/server";
import crypto from "crypto";
import { shouldAutoRedirect, findNexoraTool } from "@/lib/tool-router";

export const runtime = "nodejs";
export const maxDuration = 30;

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

function detectLanguage(message: string): string {
  // Priority order: more specific scripts/patterns checked first.
  // Japanese (Hiragana: 0x3040-0x309F, Katakana: 0x30A0-0x30FF)
  if (/[\u3040-\u30FF]/.test(message)) return "ja";
  // CJK unified ideographs (Chinese) — checked after Japanese
  if (/[\u4E00-\u9FFF]/.test(message)) return "zh";
  // Arabic script (0x0600-0x06FF) — shared by Arabic and Urdu
  if (/[\u0600-\u06FF]/.test(message)) {
    // Common Arabic words/letters (e.g. Arabic has the letter گ less frequently than Urdu)
    // Simple heuristic: if it contains Urdu-specific characters (گ, پ, چ, ژ, ٹ, ڈ, ڑ, ں)
    // or common Urdu words, classify as Urdu, otherwise Arabic.
    if (/[گپچژٹڈڑںۃ]/.test(message)) return "ur";
    return "ar";
  }
  // Hebrew
  if (/[\u0590-\u05FF]/.test(message)) return "he";
  // Cyrillic (Russian, Ukrainian, etc.)
  if (/[\u0400-\u04FF]/.test(message)) {
    // Detect Ukrainian-specific characters (ґ, є, і, ї)
    if (/[ґєії]/.test(message)) return "uk";
    return "ru";
  }
  // Turkish-specific Latin characters (ş, ğ, ı, ö, ü, ç, İ, Ş, Ğ, Ö, Ü, Ç)
  if (/[şğışğİŞĞÖÜÇöüç]/.test(message)) return "tr";
  // Roman Urdu — Latin-script Urdu with common words (ASCII text that contains
  // characteristic Urdu romanization patterns like "aap", "hai", "nahi", "hain",
  // "kya", "kaise", "ho", "mera", "tum", "woh", "yeh", "acha", "theek", "kyun")
  const t = message.toLowerCase();
  if (
    /^[a-z0-9\s.,!?'";:\-]+$/i.test(message) &&
    /\b(aap|hai[n]?|nahi[n]?|kya|kaise|kahan|ho|mer[aei]|tum|woh?|yeh|acha|theek|kyu[n]?|hoga|karo|raha|rahe|thi|the|chahiye|sakta|sakte|sakti|bataye|batana|likh[ie]|samajh|milta|milte|cheez|kuch|bahut|thora|thodi|waqt|baat|kaam|aaram|karna|hona|jaana|dena|laina)\b/i.test(
      t
    )
  )
    return "ur-roman";
  // Default: English / other
  return "en";
}

function smartLocalReply(message: string): string {
  const lang = detectLanguage(message);
  const t = message.toLowerCase();

  switch (lang) {
    case "ur": {
      if (t.includes("مائیک") || t.includes("آواز") || t.includes("ٹیسٹ")) {
        return "مائیک اور چیٹ ان پٹ بالکل کام کر رہا ہے۔ ابھی بیرونی AI کی ایکٹیو نہیں ہے، اس لیے میں مقامی موڈ میں جواب دے رہا ہوں۔";
      }
      return "میں NEXORA اسسٹنٹ ہوں۔ آپ کا پیغام موصول ہو گیا ہے؛ لائیو LLM کی جڑتے ہی مکمل تفصیلی جواب بھی شروع ہو جائے گا۔";
    }
    case "ar":
      return "تم استلام الرسالة. NEXORA تعمل حاليًا في الوضع المحلي إلى أن يتم توصيل مفتاح الذكاء الاصطناعي الخارجي.";
    case "ja":
      return "メッセージを受信しました。NEXORAは現在ローカルモードで動作しています。外部AIキーが接続されると、完全なオンラインレスポンスが再開されます。";
    case "zh":
      return "已收到消息。NEXORA 当前处于本地模式，接入外部 AI 密钥后将恢复完整在线回复。";
    case "ru":
      return "Сообщение получено. NEXORA работает в локальном режиме до подключения внешнего ключа ИИ.";
    case "uk":
      return "Повідомлення отримано. NEXORA працює в локальному режимі до підключення зовнішнього ключа ШІ.";
    case "tr":
      return "Mesaj alındı. NEXORA şu anda yerel modda çalışıyor. Harici bir AI anahtarı bağlandığında tam çevrimiçi yanıt devam edecek.";
    case "he":
      return "ההודעה התקבלה. NEXORA פועלת כעת במצב מקומי עד לחיבור מפתח בינה מלאכותית חיצוני.";
    case "ur-roman":
      return "Message mil gaya. NEXORA abhi local mode mein kaam kar raha hai, jab tak ek active upstream LLM key connect nahi hoti.";
    default:
      return "Message received. NEXORA is responding in local assistant mode until an active upstream LLM key is connected.";
  }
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
  "You are NEXORA AI. Strictly match the exact language and script of the user's latest message on EVERY turn. " +
  "If the user switches from Urdu to English, Arabic, Hindi, Turkish, Russian, Japanese, Chinese, Ukrainian, Hebrew, or Roman Urdu, switch IMMEDIATELY and ignore earlier messages' languages. " +
  "Arabic script without Urdu-specific letters (پ، ٹ، چ، ڈ، ڑ، ژ، گ، ں، بھ، پھ، تھ، ٹھ، جھ، چھ، دھ، ڈھ، کھ، گھ) MUST be answered in Arabic, NOT Urdu. " +
  "Devanagari MUST be answered in Hindi. Cyrillic MUST be answered in Russian. Latin English MUST be answered in English. " +
  "Never force Content HQ routing or fixed greeting templates.";


const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";

// Groq retires model IDs regularly (e.g. llama-3.1-70b-versatile, mixtral-8x7b-32768).
// Keep current public production models first, then legacy IDs that some keys still have
// access to, so a stale/decommissioned model can never surface as "groq:404" to the client.
const GROQ_MODEL_FALLBACKS = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
];

function groqModelIds(): string[] {
  const preferred = process.env.GROQ_MODEL?.trim();
  const ids = preferred ? [preferred, ...GROQ_MODEL_FALLBACKS] : GROQ_MODEL_FALLBACKS;
  return Array.from(new Set(ids.filter(Boolean)));
}

function isGroqModelUnavailable(status: number, payload: any): boolean {
  const err = payload?.error ?? {};
  const code = String(err.code ?? "").toLowerCase();
  const msg = String(err.message ?? "").toLowerCase();
  if (status === 404) return true;
  if (code === "model_not_found" || code === "model_decommissioned" || code === "model_permission_denied") {
    return true;
  }
  if (status === 400 && /(decommission|deprecat|does not exist|not found|no access)/.test(msg)) return true;
  if (status === 403 && /(model|permission)/.test(msg)) return true;
  return false;
}

function strictLanguageLock(message: string): string {
  const t = (message || "").trim();
  if (!t) return "English";
  if (/[\u0400-\u04FF]/.test(t)) return "Russian";
  if (/[\u3040-\u30FF]/.test(t)) return "Japanese";
  if (/[\u4E00-\u9FFF]/.test(t)) return "Chinese";
  if (/[\u0900-\u097F]/.test(t)) return "Hindi";
  if (/[\u0600-\u06FF]/.test(t)) {
    const hasUrduOnly = /[\u0679\u067E\u0686\u0688\u0691\u0698\u06A9\u06AF\u06BA\u06BE\u06C1\u06CC]/.test(t);
    const hasArabicMarkers = /\b(ال|في|من|على|إلى|الى|كيف|ما|ماذا|هل|نعم|لا|مرحبا|أهلا|اهلا|حبيبي|يا|شكرا|شكراً)\b/.test(t);
    if (hasArabicMarkers && !hasUrduOnly) return "Arabic";
    return hasUrduOnly ? "Urdu" : "Arabic";
  }
  const lower = t.toLowerCase();
  if (/\b(aap|kya|kaise|hain|nahi|nahin|acha|achha|theek|thik|kyun|kyu|mera|tum|woh|yeh|karo|sakta|chahiye|baat|kaam|shukriya|batao)\b/.test(lower)) {
    return "Roman Urdu";
  }
  return "English";
}

async function askGroq(opts: {
  apiKey: string;
  message: string;
  history: ChatMsg[];
  signal: AbortSignal;
}): Promise<{ reply: string; model: string; errors: string[] }> {
  const errors: string[] = [];
  for (const model of groqModelIds()) {
    if (opts.signal.aborted) break;
    try {
      const res = await fetch(GROQ_CHAT_URL, {
        method: "POST",
        signal: opts.signal,
        headers: {
          Authorization: `Bearer ${opts.apiKey}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...opts.history, { role: "system", content: "LANGUAGE_LOCK=" + strictLanguageLock(opts.message) + ". Reply ONLY in that language and script. Ignore all previous turns." },
            { role: "user", content: opts.message },
          ],
          temperature: 0.5,
        }),
      });
      const data = await res.json().catch(() => ({}) as any);
      const reply = data?.choices?.[0]?.message?.content?.trim();
      if (res.ok && reply) return { reply, model, errors };
      const code = data?.error?.code ? `:${data.error.code}` : "";
      errors.push(`groq:${res.status}${code}:${model}`);
      // Only retry another model when the failure is specific to the model ID or access
      // to it. Auth/rate-limit/quota errors apply to every model, so stop early.
      if (!isGroqModelUnavailable(res.status, data)) break;
    } catch (err: any) {
      errors.push(opts.signal.aborted ? `groq:timeout:${model}` : `groq:error:${err?.message || "fetch_failed"}`);
      break;
    }
  }
  return { reply: "", model: "", errors };
}

function normalizeHistory(raw: unknown): ChatMsg[] {
  if (!Array.isArray(raw)) return [];
  const out: ChatMsg[] = [];
  for (const item of raw) {
    const role = (item as any)?.role;
    const content = (item as any)?.content;
    if ((role === "user" || role === "assistant") && typeof content === "string" && content.trim()) {
      out.push({ role, content: content.trim().normalize("NFC").slice(0, 4000) });
    }
  }
  return out.slice(-8);
}

export async function POST(req: Request) {
  let message = "";
  try {
    const body = await req.json().catch(() => ({}));
    message = String(body?.message ?? body?.prompt ?? "")
      .trim()
      .normalize("NFC")
      .slice(0, 4000);
    let history: ChatMsg[] = normalizeHistory(body?.history);
    // The client appends the new user turn before POSTing, and this route also appends
    // it below. Drop the duplicate so the model does not receive the same turn twice.
    while (history.length > 0) {
      const last = history[history.length - 1];
      if (last.role === "user" && last.content === message) {
        history = history.slice(0, -1);
      } else {
        break;
      }
    }

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const errors: string[] = [];
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);

    try {
      const groqKey = process.env.GROQ_API_KEY?.trim();
      if (!isPlaceholderKey(groqKey)) {
        const result = await askGroq({ apiKey: groqKey as string, message, history, signal: controller.signal });
        if (result.reply) return NextResponse.json({ reply: result.reply, provider: "groq", model: result.model });
        errors.push(...result.errors);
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
      (() => { const nav = shouldAutoRedirect(message) ? findNexoraTool(message) : null; return { reply: smartLocalReply(message), provider: "local_fallback", ...(nav ? { redirectTo: nav.route, toolLabel: nav.name } : {}) }; })(),
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      (() => { const nav = shouldAutoRedirect(message) ? findNexoraTool(message) : null; return { reply: smartLocalReply(message), provider: "local_fallback", ...(nav ? { redirectTo: nav.route, toolLabel: nav.name } : {}) }; })(),
      { status: 200 }
    );
  }
}













