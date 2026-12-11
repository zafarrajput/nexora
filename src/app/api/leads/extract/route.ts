import { recallLearnedKnowledge, evolveFromInteraction } from '@/lib/selfEvolve';
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const OWNER_EMAIL = 'zafarrajput@gmail.com';
const FREE_TRIAL_LIMIT = 25;

// In-memory fallback ledger if Supabase service key is not yet configured
const memoryIpQuota = new Map<string, number>();

function sha256(value: string): string {
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY || 'nexora-ip-guard-salt-v1';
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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const __topic = String(body.niche || 'leads');
    const __recalled = await recallLearnedKnowledge('leads', __topic);
    void evolveFromInteraction({
      serviceKeyName: 'leads',
      queryTopic: __topic,
      summary: `Auto-learned from user search: ${__topic} (hits: ${__recalled.totalLearnedCount})`,
      outputPayload: { topic: __topic, timestamp: new Date().toISOString() },
    });
    const source = String(body?.source || 'Google Maps').slice(0, 60);
    const niche = String(body?.niche || '').trim().slice(0, 80);
    const city = String(body?.city || '').trim().slice(0, 60);
    const requested = Math.min(Math.max(1, Number(body?.count) || 5), 100);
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

    // Check existing usage by IP hash OR Device hash (blocks multi-account abuse on same IP/device)
    let alreadyUsed = memoryIpQuota.get(ipHash) || 0;
    if (deviceHash) {
      alreadyUsed = Math.max(alreadyUsed, memoryIpQuota.get(`dev:${deviceHash}`) || 0);
    }

    if (supabase) {
      const orFilter = deviceHash
        ? `ip_hash.eq.${ipHash},device_hash.eq.${deviceHash}`
        : `ip_hash.eq.${ipHash}`;

      const { data: rows } = await supabase
        .from('lead_trial_usage')
        .select('leads_used')
        .or(orFilter);

      if (rows && rows.length > 0) {
        const dbMax = Math.max(...rows.map((r) => Number(r.leads_used) || 0));
        alreadyUsed = Math.max(alreadyUsed, dbMax);
      }
    }

    const remainingFree = isUnlimited
      ? 999999
      : Math.max(0, FREE_TRIAL_LIMIT - alreadyUsed);

    if (checkOnly) {
      return NextResponse.json({
        ok: true,
        isUnlimited,
        used: alreadyUsed,
        remainingFree: isUnlimited ? null : remainingFree,
        limit: FREE_TRIAL_LIMIT,
      });
    }

    if (!niche || !city) {
      return NextResponse.json(
        { ok: false, error: 'Niche aur City darj karein.' },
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
              'Is IP / Device se free trial (25 leads) pehle hi use ho chuka hai. Naye account se free trial nahi milega — Pro Plan unlock karein.',
          },
          { status: 402 }
        );
      }

      if (requested > remainingFree) {
        return NextResponse.json(
          {
            ok: false,
            code: 'QUOTA_EXCEEDED',
            remainingFree,
            error: `Is IP par sirf ${remainingFree} free leads baqi hain. Quantity kam karein ya Pro upgrade karein.`,
          },
          { status: 402 }
        );
      }

      const newTotal = alreadyUsed + requested;
      memoryIpQuota.set(ipHash, newTotal);
      if (deviceHash) memoryIpQuota.set(`dev:${deviceHash}`, newTotal);

      if (supabase) {
        await supabase.from('lead_trial_usage').upsert(
          {
            ip_hash: ipHash,
            device_hash: deviceHash,
            user_email: userEmail || null,
            leads_used: newTotal,
            max_free_leads: FREE_TRIAL_LIMIT,
            last_used_at: new Date().toISOString(),
          },
          { onConflict: 'ip_hash' }
        );
      }
    }

    // Generate structured preview leads (ready to swap with live Apify Actor call when APIFY_TOKEN is set)
    const leads = Array.from({ length: requested }, (_, idx) => ({
      id: `${Date.now()}-${idx}`,
      business: `${niche} #${idx + 1}`,
      source: source.split(' ')[0],
      contact: `+92-300-${String(1000000 + Math.floor(Math.random() * 8999999))}`,
      city,
    }));

    return NextResponse.json({
      ok: true,
      isUnlimited,
      remainingFree: isUnlimited ? null : Math.max(0, remainingFree - requested),
      leads,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Lead extraction request failed.' },
      { status: 500 }
    );
  }
}
