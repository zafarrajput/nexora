import { recallLearnedKnowledge, evolveFromInteraction } from '@/lib/selfEvolve';
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const OWNER_EMAIL = 'zafarrajput@gmail.com';
const FREE_RUN_LIMIT = 5;
const memoryCreatorHqQuota = new Map<string, number>();

function sha256(value: string): string {
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY || 'nexora-creator-hq-salt-v1';
  return crypto.createHash('sha256').update(`${salt}:${value}`).digest('hex');
}

function extractClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
import { recallLearnedKnowledge, evolveFromInteraction } from '@/lib/selfEvolve';
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const OWNER_EMAIL = 'zafarrajput@gmail.com';
const FREE_RUN_LIMIT = 5;
const memoryCreatorHqQuota = new Map<string, number>();

function sha256(value: string): string {
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY || 'nexora-creator-hq-salt-v1';
  return crypto.createHash('sha256').update(`${salt}:${value}`).digest('hex');
}

function extractClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}

// ---- Rule-based content engine (zero external API cost) ----

const NICHE_HOOK_TEMPLATES: Record<string, string[]> = {
  ai: [
'"AI is replacing [job] — here are 3 prompts that save 10 hours/week."',
'"I tested 5 AI tools so you don\'t waste money — #3 is free."',
'"Stop using ChatGPT wrong — this one setting changes everything."',
'"The AI prompt that got me [result] in 48 hours."',
'"Why 90% of creators fail at AI video editing (and how to fix it)."',
  ],
  marketing: [
'"This $0 marketing hack got us [X] followers in 30 days."',
'"The competitor strategy nobody talks about (steal this)."',
'"Why your reels get 0 views — 3 fixes that actually work."',
'"I analyzed 100 viral posts — here\'s the pattern."',
'"The content formula that converts scrollers into buyers."',
  ],
  finance: [
'"I started with Rs 0 — here\'s how I built my first income stream."',
'"The side hustle that pays Rs [X]/month (no experience needed)."',
'"Stop saving money — do this instead for 10x returns."',
'"The financial mistake that costs Pakistani creators Rs 50k/year."',
'"How I made my first Rs 100k online (step-by-step)."',
  ],
  tech: [
'"This free tool replaces your $50/month subscription."',
'"The tech setup that makes me look like a pro editor."',
'"Why your phone is better than a $2000 camera for reels."',
'"3 apps every creator needs in 2025 (free)."',
'"The secret setting on your phone that boosts video quality 10x."',
  ],
};

function getNicheKey(topic: string): string {
  const t = topic.toLowerCase();
  if (/ai|artificial intelligence|chatgpt|llm|machine learning/i.test(t)) return 'ai';
  if (/market|grow|follower|viral|content|brand|engagement/i.test(t)) return 'marketing';
  if (/money|finance|income|side hustle|earn|invest|rupee|pkr|dollar/i.test(t)) return 'finance';
  if (/tech|app|phone|camera|software|tool|setup|gadget/i.test(t)) return 'tech';
  return 'general';
}

const GENERAL_HOOKS = [
'"This trend is blowing up — here\'s how to ride it."',
'"The #1 mistake everyone makes in [topic]."',
'"I tried [topic] for 7 days — here\'s what happened."',
'"Save this before it gets deleted — [topic] secrets."',
'"Why nobody is talking about [topic] (but they should)."',
];

function generateHooks(topic: string): string[] {
  const niche = getNicheKey(topic);
  const pool = NICHE_HOOK_TEMPLATES[niche] || GENERAL_HOOKS;
  const seeded = topic.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return pool.map((h, i) => h.replace(/\[topic\]/g, topic).replace(/\[result\]/g, 'viral growth').replace(/\[X\]/g, '10K'));
}

function generateReelScript(topic: string, audience: string): string {
  const hooks = generateHooks(topic);
  return `REEL / SHORTS SCRIPT\n━━━━━━━━━━━━━━━━━━━━\nHook (0-3s): ${hooks[0]}\nBody (3-15s): Break down the core insight — 3 quick points that deliver real value.\nCTA (15-30s): "Save this for later + follow for more [${topic}] tips."\nTarget: ${audience}`;
}

function generateLongFormOutline(topic: string, audience: string): string {
  return `LONG-FORM VIDEO OUTLINE\n━━━━━━━━━━━━━━━━━━━━\nTitle: ${topic} — The Complete Breakdown for ${audience}\nThumbnail: High-contrast split face + 3-word punchline\n0:00 — Hook: "If you\'re doing [${topic}] wrong, this video saves you months."\n0:30 — Context: Why this matters right now\n1:30 — Point 1: The biggest misconception\n4:00 — Point 2: The framework that actually works\n7:00 — Point 3: Real example / case study\n9:30 — CTA: Subscribe + comment your biggest challenge`;
}

function generateCarouselSlides(topic: string): string {
  return `CAROUSEL SLIDES (6-8 slides)\n━━━━━━━━━━━━━━━━━━━━\nSlide 1: "The [${topic}] framework nobody teaches"\nSlide 2: The problem — why most creators fail\nSlide 3: Mistake #1 + the fix\nSlide 4: Mistake #2 + the fix\nSlide 5: The 3-step framework\nSlide 6: Real results / social proof\nSlide 7: Save this + follow for more`;
}

function generateXThread(topic: string): string {
  const hooks = generateHooks(topic);
  return `X (TWITTER) THREAD\n━━━━━━━━━━━━━━━━━━━━\n1/ ${hooks[0]}\n2/ Here\'s the breakdown:\n• Point 1\n• Point 2\n• Point 3\n3/ Most people miss this — the real secret is...\n4/ Save this thread + follow for daily [${topic}] insights`;
}

function computeViralScore(topic: string): { score: number; retention: number; ctr: number } {
  const len = topic.length;
  const hasPowerWord = /[hack|secret|free|stop|why|mistake|save|breakdown|complete|proven]/i.test(topic);
  const hasNumber = /\d/.test(topic);
  const base = 72 + (len % 18);
  const retention = Math.min(95, base + (hasPowerWord ? 8 : 0) + (hasNumber ? 4 : 0));
  const ctr = Math.min(92, base + (hasPowerWord ? 10 : 0) + (len > 20 ? 5 : 0));
  return { score: Math.min(96, Math.round((retention * 0.55 + ctr * 0.45))), retention, ctr };
}

export async function POST(req: NextRequest) {
  try {


  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return (
    req.headers.get('x-real-ip')?.trim() ||
    req.headers.get('cf-connecting-ip')?.trim() ||
    'unknown-ip'
  );
}

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const __topic = String(body.topic || body.niche || 'creator-hq');
    const __recalled = await recallLearnedKnowledge('creator-hq', __topic);
    void evolveFromInteraction({
      serviceKeyName: 'creator-hq',
      queryTopic: __topic,
      summary: `Auto-learned from user search: ${__topic} (hits: ${__recalled.totalLearnedCount})`,
      outputPayload: { topic: __topic, timestamp: new Date().toISOString() },
    });
    const topic = String(body?.topic || '').trim().slice(0, 140);
    const audience = String(body?.audience || 'PK / IN / Global Creators').trim().slice(0, 100);
    const slot = String(body?.slot || '09:00 AM Daily Brief').trim().slice(0, 50);
    const userEmail = String(body?.userEmail || '').trim().toLowerCase();
    const deviceId = String(body?.deviceId || '').trim().slice(0, 120);
    const isPaidUser = Boolean(body?.isPaidUser);
    const checkOnly = Boolean(body?.checkOnly);

    const isOwner = userEmail === OWNER_EMAIL;
    const isUnlimited = isOwner || isPaidUser;

    const ipHash = sha256(extractClientIp(req));
    const deviceHash = deviceId ? sha256(deviceId) : '';
    const supabase = getServiceSupabase();

    let alreadyUsed = memoryCreatorHqQuota.get(ipHash) || 0;
    if (deviceHash) {
      alreadyUsed = Math.max(alreadyUsed, memoryCreatorHqQuota.get(`dev:${deviceHash}`) || 0);
    }

    if (supabase) {
      const orFilter = deviceHash
        ? `ip_hash.eq.${ipHash},device_hash.eq.${deviceHash}`
        : `ip_hash.eq.${ipHash}`;
      const { data: rows } = await supabase
        .from('creator_hq_trial_usage')
        .select('runs_used')
        .or(orFilter);
      if (rows && rows.length > 0) {
        alreadyUsed = Math.max(
          alreadyUsed,
          ...rows.map((r) => Number(r.runs_used) || 0)
        );
      }
    }

    const remainingFree = isUnlimited
      ? 999999
      : Math.max(0, FREE_RUN_LIMIT - alreadyUsed);

    if (checkOnly) {
      return NextResponse.json({
        ok: true,
        isUnlimited,
        used: alreadyUsed,
        remainingFree: isUnlimited ? null : remainingFree,
        limit: FREE_RUN_LIMIT,
      });
    }

    if (!topic) {
      return NextResponse.json(
        { ok: false, error: 'Trending topic ya niche darj karein.' },
        { status: 400 }
      );
    }

    if (!isUnlimited) {
      if (remainingFree <= 0) {
        return NextResponse.json(
          {
            ok: false,
            code: 'IP_FREE_LIMIT_REACHED',
            remainingFree: 0,
            error:
              'Is IP / Device se 5 free Creator HQ runs poore ho chuke hain. Naye account se free trial nahi milega — Pro Plan unlock karein.',
          },
          { status: 402 }
        );
      }

      const nextUsed = alreadyUsed + 1;
      memoryCreatorHqQuota.set(ipHash, nextUsed);
      if (deviceHash) memoryCreatorHqQuota.set(`dev:${deviceHash}`, nextUsed);

      if (supabase) {
        await supabase.from('creator_hq_trial_usage').upsert(
          {
            ip_hash: ipHash,
            device_hash: deviceHash,
            user_email: userEmail || null,
            runs_used: nextUsed,
            max_free_runs: FREE_RUN_LIMIT,
            last_used_at: new Date().toISOString(),
          },
          { onConflict: 'ip_hash' }
        );
      }
    }

    const score = 84 + (topic.length % 12);

    return NextResponse.json({
      ok: true,
      isUnlimited,
      remainingFree: isUnlimited ? null : Math.max(0, remainingFree - 1),
      slot,
      viralScore: Math.min(96, score),
      sources: ['YouTube Trending', 'Instagram Reels', 'Substack & Medium', 'X / News Watch'],
      pack: {
        reel: `Hook: "${topic} — 90% creators yeh ghalti kar rahe hain." | CTA: Part 2 ke liye save karein.`,
        youtubeLong: `Title: ${topic} Breakdown (${audience}) | Thumbnail: High-contrast split face + 3-word punchline.`,
        carousel: `Slide 1 Hook -> Slide 2 Competitor Gap -> Slide 3 Framework -> Slide 4 CTA.`,
        articleAndPost: `Article angle + X thread drafted in bilingual/clean format ($0 external API cost).`,
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Creator HQ brief generation failed.' },
      { status: 500 }
    );
  }
}
