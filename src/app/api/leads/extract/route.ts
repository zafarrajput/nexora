import { recallLearnedKnowledge, evolveFromInteraction } from '@/lib/selfEvolve';
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const OWNER_EMAIL = 'zafarrajput@gmail.com';
const FREE_TRIAL_LIMIT = 25;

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

type OsmElement = {
  id?: number | string;
  tags?: Record<string, string | undefined>;
};

async function geocodeCity(city: string): Promise<{ lat: number; lon: number } | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(city)}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'NEXORA-LeadEngine/1.0 (contact@nexora.app)',
        'Accept-Language': 'en',
      },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return null;
    const arr = (await res.json()) as Array<{ lat?: string; lon?: string }>;
    if (!Array.isArray(arr) || arr.length === 0) return null;
    const lat = Number(arr[0].lat);
    const lon = Number(arr[0].lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    return { lat, lon };
  } catch {
    return null;
  }
}

async function fetchLiveOsmLeads(params: {
  niche: string;
  city: string;
  sourceLabel: string;
  limit: number;
}): Promise<{
  leads: Array<{ id: string; business: string; source: string; contact: string; city: string }>;
  dataSource: 'openstreetmap-live' | 'openstreetmap-nominatim' | 'openstreetmap-timeout' | 'city-not-found';
}> {
  const coords = await geocodeCity(params.city);
  if (!coords) {
    return { leads: [], dataSource: 'city-not-found' };
  }

  const safeNiche = params.niche.replace(/["\\]/g, '').trim();
  const maxItems = Math.min(Math.max(params.limit * 2, 12), 30);
  const query = `[out:json][timeout:10];(node["name"~"${safeNiche}",i](around:9000,${coords.lat},${coords.lon});way["name"~"${safeNiche}",i](around:9000,${coords.lat},${coords.lon}););out center ${maxItems};`;

  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
  ];

  for (const endpoint of endpoints) {
    try {
      const osmRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=UTF-8',
          'User-Agent': 'NEXORA-LeadEngine/1.0 (contact@nexora.app)',
        },
        body: query,
        signal: AbortSignal.timeout(11000),
      });

      if (!osmRes.ok) continue;

      const data = (await osmRes.json()) as { elements?: OsmElement[] };
      const elements = Array.isArray(data?.elements) ? data.elements : [];

      const seen = new Set<string>();
      const leads: Array<{ id: string; business: string; source: string; contact: string; city: string }> = [];

      for (let i = 0; i < elements.length; i++) {
        const el = elements[i];
        const tags = el?.tags ?? {};
        const name = String(tags.name || tags['name:en'] || '').trim();
        if (!name) continue;
        const dedupeKey = name.toLowerCase();
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);

        const phone = String(tags.phone || tags['contact:phone'] || tags['contact:mobile'] || '').trim();
        const website = String(tags.website || tags['contact:website'] || '').trim();
        const email = String(tags.email || tags['contact:email'] || '').trim();
        const street = String(tags['addr:street'] || tags['addr:full'] || tags['addr:suburb'] || '').trim();

        const contact =
          phone ||
          email ||
          website ||
          (street ? `${street}, ${params.city}` : `Listed on Map (${params.city})`);

        leads.push({
          id: String(el?.id ?? `${Date.now()}-${i}`),
          business: name,
          source: `${params.sourceLabel} (Live Map)`,
          contact,
          city: params.city,
        });

        if (leads.length >= params.limit) break;
      }

      if (leads.length > 0) {
        return { leads, dataSource: 'openstreetmap-live' };
      }
    } catch {
      // try next mirror
    }
  }

  // Fast Nominatim POI fallback if Overpass is busy
  try {
    const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=${Math.min(params.limit, 25)}&q=${encodeURIComponent(`${safeNiche} in ${params.city}`)}`;
    const nomRes = await fetch(nomUrl, {
      headers: {
        'User-Agent': 'NEXORA-LeadEngine/1.0 (contact@nexora.app)',
        'Accept-Language': 'en',
      },
      signal: AbortSignal.timeout(8000),
    });
    if (nomRes.ok) {
      const items = (await nomRes.json()) as Array<{
        place_id?: number | string;
        name?: string;
        display_name?: string;
      }>;
      if (Array.isArray(items) && items.length > 0) {
        const leads = items.slice(0, params.limit).map((item, idx) => {
          const display = String(item.display_name || '');
          const parts = display.split(',').map((p) => p.trim()).filter(Boolean);
          const business = String(item.name || parts[0] || `${safeNiche} #${idx + 1}`).trim();
          const addr = parts.slice(1, 4).join(', ') || params.city;
          return {
            id: String(item.place_id ?? `${Date.now()}-${idx}`),
            business,
            source: `${params.sourceLabel} (Live Map)`,
            contact: addr,
            city: params.city,
          };
        });
        return { leads, dataSource: 'openstreetmap-nominatim' };
      }
    }
  } catch {
    // ignore
  }

  return { leads: [], dataSource: 'openstreetmap-timeout' };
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
    const requested = Math.min(Math.max(1, Number(body?.count ?? body?.limit) || 5), 100);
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
    }

    const liveResult = await fetchLiveOsmLeads({
      niche,
      city,
      sourceLabel: source.split(' ')[0],
      limit: requested,
    });

    const consumed = liveResult.leads.length;

    if (!isUnlimited && consumed > 0) {
      const newTotal = alreadyUsed + consumed;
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

    return NextResponse.json({
      ok: true,
      dataSource: liveResult.dataSource,
      isUnlimited,
      remainingFree: isUnlimited ? null : Math.max(0, remainingFree - consumed),
      leads: liveResult.leads,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Lead extraction request failed.' },
      { status: 500 }
    );
  }
}
