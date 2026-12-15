import { recallLearnedKnowledge, evolveFromInteraction } from '@/lib/selfEvolve';
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const OWNER_EMAIL = 'zafarrajput@gmail.com';
const FREE_RUN_LIMIT = 10;
const memorySellbirdQuota = new Map<string, number>();

function sha256(value: string): string {
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY || 'nexora-sellbird-salt-v1';
  return crypto.createHash('sha256').update(`${salt}:${value}`).digest('hex');
}

function extractClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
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
    const __topic = String(body.offer || 'sellbird');
    const __recalled = await recallLearnedKnowledge('sellbird', __topic);
    void evolveFromInteraction({
      serviceKeyName: 'sellbird',
      queryTopic: __topic,
      summary: `Auto-learned from user search: ${__topic} (hits: ${__recalled.totalLearnedCount})`,
      outputPayload: { topic: __topic, timestamp: new Date().toISOString() },
    });
    const offer = String(body?.offer || '').trim().slice(0, 120);
    const idealCustomer = String(body?.idealCustomer || '').trim().slice(0, 120);
    const intervalMinutes = [15, 30, 60].includes(Number(body?.intervalMinutes))
      ? Number(body?.intervalMinutes)
      : 15;
    const userEmail = String(body?.userEmail || '').trim().toLowerCase();
    const deviceId = String(body?.deviceId || '').trim().slice(0, 120);
    const isPaidUser = Boolean(body?.isPaidUser);
    const checkOnly = Boolean(body?.checkOnly);

    const isOwner = userEmail === OWNER_EMAIL;
    const isUnlimited = isOwner || isPaidUser;

    const ipHash = sha256(extractClientIp(req));
    const deviceHash = deviceId ? sha256(deviceId) : '';
    const supabase = getServiceSupabase();

    let alreadyUsed = memorySellbirdQuota.get(ipHash) || 0;
    if (deviceHash) {
      alreadyUsed = Math.max(alreadyUsed, memorySellbirdQuota.get(`dev:${deviceHash}`) || 0);
    }

    if (supabase) {
      const orFilter = deviceHash
        ? `ip_hash.eq.${ipHash},device_hash.eq.${deviceHash}`
        : `ip_hash.eq.${ipHash}`;
      const { data: rows } = await supabase
        .from('sellbird_trial_usage')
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

    if (!offer || !idealCustomer) {
      return NextResponse.json(
        { ok: false, error: 'Enter both an offer and an ideal customer.' },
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
              'Is IP / Device se 10 free Sellbird runs poore ho chuke hain. Naye account se free trial nahi milega — Pro Plan unlock karein.',
          },
          { status: 402 }
        );
      }

      const nextUsed = alreadyUsed + 1;
      memorySellbirdQuota.set(ipHash, nextUsed);
      if (deviceHash) memorySellbirdQuota.set(`dev:${deviceHash}`, nextUsed);

      if (supabase) {
        await supabase.from('sellbird_trial_usage').upsert(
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

    const prospects = [
      {
        company: `${idealCustomer} — Prospect A`,
        signal: 'No instant booking / funnel gap detected',
        draft: `Hi team, noticed you serve ${idealCustomer} — we built a short plan for ${offer}. Open to a quick look?`,
        replyStatus: 'Interested (Draft reply queued)',
      },
      {
        company: `${idealCustomer} — Prospect B`,
        signal: 'High review volume, weak outbound reply speed',
        draft: `Quick note on ${offer}: we can help ${idealCustomer} convert inbound inquiries faster.`,
        replyStatus: 'Waiting for approval',
      },
      {
        company: `${idealCustomer} — Prospect C`,
        signal: 'Active local demand signal',
        draft: `Sharing a 2-step ${offer} audit tailored for ${idealCustomer}.`,
        replyStatus: 'Follow-up scheduled',
      },
    ];

    return NextResponse.json({
      ok: true,
      isUnlimited,
      remainingFree: isUnlimited ? null : Math.max(0, remainingFree - 1),
      intervalMinutes,
      funnel: { found: 13, fit: 6, emailed: 4, replied: 3, meetings: 1 },
      prospects,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Business Outreach autopilot failed.' },
      { status: 500 }
    );
  }
}
