import { recallLearnedKnowledge, evolveFromInteraction } from '@/lib/selfEvolve';
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const OWNER_EMAIL = 'zafarrajput@gmail.com';
const FREE_RUN_LIMIT = 5;

const memoryHermesIpQuota = new Map<string, number>();

function sha256(value: string): string {
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY || 'nexora-hermes-ip-salt-v1';
  return crypto.createHash('sha256').update(`${salt}:${value}`).digest('hex');
}

function extractClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  const cfIp = req.headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;
  return 'unknown-ip';
}

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}

function buildFallbackSkillPlan(skill: string, prompt: string, gateway: string): string[] {
  return [
    `[Skill Loaded]: ${skill} (Built-in Pack - Sandbox Fallback)`,
    `[Task]: "${prompt}"`,
    `[Step 1 - Scope]: Define target niche, audience, and measurable outcome.`,
    `[Step 2 - Execution]: Draft 3 high-retention hooks, competitor gaps, and CTA checklist.`,
    `[Step 3 - Delivery]: Format output for ${gateway} (external WhatsApp/Telegram bridges deferred).`,
  ];
}

async function generateLiveSkillPlan(
  skill: string,
  prompt: string,
  gateway: string
): Promise<{ steps: string[]; source: 'groq-live' | 'sandbox-fallback' }> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return { steps: buildFallbackSkillPlan(skill, prompt, gateway), source: 'sandbox-fallback' };
  }

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        temperature: 0.5,
        max_tokens: 450,
        messages: [
          {
            role: 'system',
            content:
              'You are NEXORA Hermes Autonomous Skill Engine. Return ONLY a JSON array of 4 to 5 concise, actionable execution steps tailored to ANY user niche or prompt. No markdown fences.',
          },
          {
            role: 'user',
            content: `Skill: ${skill}\nGateway: ${gateway}\nCommand: ${prompt}`,
          },
        ],
      }),
      signal: AbortSignal.timeout(14000),
    });

    if (!res.ok) {
      return { steps: buildFallbackSkillPlan(skill, prompt, gateway), source: 'sandbox-fallback' };
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = String(data?.choices?.[0]?.message?.content || '').trim();
    const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

    let parsed: unknown;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      const lines = cleaned
        .split('\n')
        .map((l) => l.replace(/^[-*\d.)\s]+/, '').trim())
        .filter(Boolean)
        .slice(0, 5);
      if (lines.length > 0) {
        return { steps: lines, source: 'groq-live' };
      }
      return { steps: buildFallbackSkillPlan(skill, prompt, gateway), source: 'sandbox-fallback' };
    }

    if (Array.isArray(parsed) && parsed.length > 0) {
      const steps = parsed.map((item) => String(item).trim()).filter(Boolean).slice(0, 6);
      if (steps.length > 0) {
        return { steps, source: 'groq-live' };
      }
    }

    return { steps: buildFallbackSkillPlan(skill, prompt, gateway), source: 'sandbox-fallback' };
  } catch {
    return { steps: buildFallbackSkillPlan(skill, prompt, gateway), source: 'sandbox-fallback' };
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const __topic = String(body.skillId || body.prompt || 'hermes');
    const __recalled = await recallLearnedKnowledge('hermes', __topic);
    void evolveFromInteraction({
      serviceKeyName: 'hermes',
      queryTopic: __topic,
      summary: `Auto-learned from user search: ${__topic} (hits: ${__recalled.totalLearnedCount})`,
      outputPayload: { topic: __topic, timestamp: new Date().toISOString() },
    });
    const skill = String(body?.skill || 'Social Media & Growth Manager').slice(0, 80);
    const gateway = String(body?.gateway || 'Web Dashboard').slice(0, 40);
    const prompt = String(body?.prompt || '').trim().slice(0, 400);
    const userEmail = String(body?.userEmail || '').trim().toLowerCase();
    const deviceId = String(body?.deviceId || '').trim().slice(0, 120);
    const isPaidUser = Boolean(body?.isPaidUser);
    const checkOnly = Boolean(body?.checkOnly);

    const isOwner = userEmail === OWNER_EMAIL;
    const isUnlimited = isOwner || isPaidUser;

    const rawIp = extractClientIp(req);
    const ipHash = sha256(rawIp);
    const deviceHash = deviceId ? sha256(deviceId) : '';

    const supabase = getServiceSupabase();

    let alreadyUsed = memoryHermesIpQuota.get(ipHash) || 0;
    if (deviceHash) {
      alreadyUsed = Math.max(alreadyUsed, memoryHermesIpQuota.get(`dev:${deviceHash}`) || 0);
    }

    if (supabase) {
      const orFilter = deviceHash
        ? `ip_hash.eq.${ipHash},device_hash.eq.${deviceHash}`
        : `ip_hash.eq.${ipHash}`;

      const { data: rows } = await supabase
        .from('hermes_trial_usage')
        .select('runs_used')
        .or(orFilter);

      if (rows && rows.length > 0) {
        const dbMax = Math.max(...rows.map((r) => Number(r.runs_used) || 0));
        alreadyUsed = Math.max(alreadyUsed, dbMax);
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

    if (!prompt) {
      return NextResponse.json(
        { ok: false, error: 'Apna kaam ya command likhein (e.g. Competitor video audit ya Reels plan).' },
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
              'Is IP / Device se 5 free agent runs ki limit poori ho chuki hai. Naye account se free trial nahi milega - Pro Plan unlock karein.',
          },
          { status: 402 }
        );
      }

      const newTotal = alreadyUsed + 1;
      memoryHermesIpQuota.set(ipHash, newTotal);
      if (deviceHash) memoryHermesIpQuota.set(`dev:${deviceHash}`, newTotal);

      if (supabase) {
        await supabase.from('hermes_trial_usage').upsert(
          {
            ip_hash: ipHash,
            device_hash: deviceHash,
            user_email: userEmail || null,
            runs_used: newTotal,
            max_free_runs: FREE_RUN_LIMIT,
            last_used_at: new Date().toISOString(),
          },
          { onConflict: 'ip_hash' }
        );
      }
    }

    const generated = await generateLiveSkillPlan(skill, prompt, gateway);

    return NextResponse.json({
      ok: true,
      source: generated.source,
      isUnlimited,
      remainingFree: isUnlimited ? null : Math.max(0, remainingFree - 1),
      steps: generated.steps,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Hermes skill execution failed.' },
      { status: 500 }
    );
  }
}

