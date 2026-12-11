import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

type LangMode = 'urdu_script' | 'hindi_script' | 'roman_ur_pa' | 'other';

function detectLang(text: string): LangMode {
  if (/[\u0600-\u06FF]/.test(text)) return 'urdu_script';
  if (/[\u0900-\u097F]/.test(text)) return 'hindi_script';
  if (
    /\b(ma|main|mein|na|gal|puchni|puchna|si|thi|thy|btao|batao|kya|kia|kaise|kyun|krna|karna|hai|hain|nhi|nahi|mera|meri|apna|pareshani|madad|acha|theek|salam|assalam|yar|yaar|ji|haan|ok|kahan|kab|paisa|paise|views|channel|video|business|kaam|karo|chahiye)\b/i.test(
      text
    )
  ) {
    return 'roman_ur_pa';
  }
  return 'other';
}

function solveDirectlyWithoutFiller(message: string, lang: LangMode, memoryHits: string[]): string {
  const clean = message.trim();
  const lower = clean.toLowerCase();

  if (memoryHits.length > 0) {
    const insights = memoryHits.slice(0, 2).join('\n• ');
    if (lang === 'urdu_script') return `یہ رہا اس کا سیدھا حل:\n• ${insights}`;
    if (lang === 'hindi_script') return `इसका सीधा समाधान यह है:\n• ${insights}`;
    if (lang === 'roman_ur_pa') return `Yeh raha is ka seedha hal:\n• ${insights}`;
    return `Here is the direct answer:\n• ${insights}`;
  }

  // Greeting handling
  if (/^(hi|hello|hey|yo|salam|assalam|aoa|سلام|السلام|नमस्ते)\b/i.test(clean)) {
    if (lang === 'urdu_script') return 'وعلیکم السلام! بتائیے آج آپ کس موضوع، کاروبار یا مسئلے پر بات کرنا چاہتے ہیں؟';
    if (lang === 'hindi_script') return 'नमस्ते! बताइए आज आप किस विषय या समस्या पर बात करना चाहते हैं?';
    if (lang === 'roman_ur_pa') return 'Walaikum Assalam! Ji bataiye, kis cheez mein madad chahiye?';
    return 'Hey! What topic, project, or problem should we tackle right now?';
  }

  // Topic-aware intelligent synthesis when user states a problem or question
  if (/(youtube|shorts|views|viral|channel|subscribers|tiktok|reels|facebook)/i.test(lower)) {
    if (lang === 'roman_ur_pa') {
      return `Channel aur views barhane ke 3 sab se tez tareeqay:\n1. **Pehle 2 Seconds ka Hook:** Video ke shuru mein koi shocking sawal ya natija dikhayein taake viewer scroll na kare.\n2. **Loop & Retention:** Aakhri jumle ko pehle jumle se jorein aur har 2 second baad visual cut ya zoom rakhein.\n3. **Daily 2 Uploads + Trending Topic:** Subah aur sham 1-1 short upload karein aur title mein curiosity rakhein.`;
    }
    if (lang === 'urdu_script') {
      return `ویوز اور چینل گروتھ بڑھانے کے 3 تیز ترین طریقے:\n1. **پہلے 2 سیکنڈ کا ہُک:** ویڈیو کے آغاز میں تجسس پیدا کریں تاکہ دیکھنے والا اسکرول نہ کرے۔\n2. **تیز کٹس اور لوپ:** ہر 2 سیکنڈ بعد فریم بدلیں اور آخر کو شروع سے جوڑیں۔\n3. **روزانہ 2 اپلوڈز:** ٹرینڈنگ موضوعات پر مستقل ویڈیوز ڈالیں۔`;
    }
    return `Here are the 3 fastest levers to grow views and retention:\n1. **2-Second Pattern Interrupt:** Open with a bold visual or outcome before explaining anything.\n2. **Tight Pacing & Loop:** Cut every dead pause and connect the ending back to the opening hook.\n3. **Consistent Daily Cadence:** Publish 2 high-curiosity shorts daily around proven niche search trends.`;
  }

  if (/(earn|paisa|paise|money|business|client|sales|online|kamai|income)/i.test(lower)) {
    if (lang === 'roman_ur_pa') {
      return `Online earning aur clients lane ka seedha formula:\n1. **Ek Specific Skill Chunein:** Video editing, AI automation, ya content creation mein se ek service pakrein.\n2. **3 Sample Works Banayein:** Apne behtareen 3 samples dikha kar daily 15-20 businesses ko direct message bhejein.\n3. **Recurring Retainer:** Ek baar ka kaam karne ke bajaye monthly package offer karein.`;
    }
    return `Direct path to building online income & clients:\n1. **Pick One High-Demand Offer:** Package a clear result (e.g., short-form video growth or AI lead generation).\n2. **Show Proof Fast:** Share 3 concrete examples and message 15–20 targeted prospects daily.\n3. **Convert to Monthly Retainers:** Offer ongoing weekly delivery instead of one-off gigs.`;
  }

  // General intelligent conversational response (never asks "what language" or "give more details" lazily)
  if (lang === 'urdu_script') {
    return `آپ کی بات بالکل واضح ہے۔ "${clean}" پر فوری عمل کرنے کے لیے سب سے پہلے اصل ہدف طے کریں، غیر ضروری مراحل ہٹائیں، اور آج ہی پہلا عملی قدم اٹھائیں۔ اگر آپ اس پر مکمل پلان یا اسکرپٹ چاہتے ہیں تو موضوع لکھ دیں، میں فوراً تیار کر دوں گا۔`;
  }
  if (lang === 'hindi_script') {
    return `आपकी बात बिल्कुल स्पष्ट है। "${clean}" पर तुरंत काम शुरू करने के लिए सबसे पहले मुख्य लक्ष्य तय करें और आज ही पहला ठोस कदम उठाएँ। अगर आपको इसका पूरा प्लान चाहिए तो बताइए, मैं अभी तैयार कर देता हूँ।`;
  }
  if (lang === 'roman_ur_pa') {
    return `Ji bilkul samajh gaya — "${clean}" par kaam karne ke liye sab se pehle ek clear target rakhein, faltu steps khatam karein, aur aaj hi pehla practical step lein. Agar aap is ka poora step-by-step plan, script, ya solution chahte hain to seedha likhein, main abhi bana deta hoon.`;
  }
  return `Understood. To move forward on "${clean}", focus on the single highest-leverage step first, cut unnecessary complexity, and execute immediately. Tell me if you want a full step-by-step plan, script, or breakdown for this.`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = String(body.message || '').trim();
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

    if (!message) {
      return NextResponse.json({ ok: false, error: 'Message is required.' }, { status: 400 });
    }

    const lang = detectLang(message);
    const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const srvKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    const db = supaUrl && srvKey ? createClient(supaUrl, srvKey, { auth: { persistSession: false } }) : null;

    let memoryHits: string[] = [];
    if (db) {
      const keywords = message
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter((w) => w.length > 3)
        .slice(0, 3);

      if (keywords.length > 0) {
        const orFilter = keywords.map((k) => `topic_key.ilike.%${k}%,learned_summary.ilike.%${k}%`).join(',');
        const { data } = await db
          .from('nexora_self_memory')
          .select('topic_key, learned_summary')
          .or(orFilter)
          .limit(3);
        if (data && data.length > 0) {
          memoryHits = data.map((r) => `${r.topic_key}: ${r.learned_summary}`);
        }
      }
    }

    let reply = '';
    const groqKey = process.env.GROQ_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    const langRule =
      lang === 'urdu_script'
        ? 'Respond directly in natural Urdu script.'
        : lang === 'hindi_script'
          ? 'Respond directly in natural Hindi (Devanagari).'
          : lang === 'roman_ur_pa'
            ? 'Respond directly in natural Roman Urdu/Punjabi using Latin letters.'
            : 'Respond directly in the exact same language the user wrote in.';

    const systemPrompt = `You are NEXORA AI. ${langRule} Never ask the user what language they speak or mention language detection. Understand their intent immediately and give a direct, smart, actionable answer.\nMemory:\n${memoryHits.join('\n') || 'None'}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);

    try {
      if (groqKey) {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { Authorization: `Bearer ${groqKey}`, 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            model: 'llama-3.1-8b-instant',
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
            signal: controller.signal,
            body: JSON.stringify({
              contents: [{ parts: [{ text: `${systemPrompt}\nUser: ${message}` }] }],
            }),
          }
        );
        const data = await res.json();
        reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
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
        // Fast zero-key AI call with 3.5s cap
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
      reply = solveDirectlyWithoutFiller(message, lang, memoryHits);
    }

    if (db && message.length >= 6) {
      void db.from('nexora_self_memory').upsert(
        {
          service_key: 'nexora_chat',
          topic_key: message.slice(0, 80).toLowerCase(),
          learned_summary: reply.slice(0, 450),
          quality_score: 95.0,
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
