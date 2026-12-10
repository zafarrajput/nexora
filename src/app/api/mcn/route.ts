import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const MCN_FILE = path.join(process.cwd(), 'data', 'nexora-mcn.json');
const MCN_PROJECT_NAME = '__NEXORA_MCN_ROSTER__';

const DEFAULT_MCN = {
  channels: [
    {
      id: 'ch_1',
      name: 'Dastaan-e-Fatah',
      handle: '@DastaanEFatah',
      platform: 'YouTube Shorts',
      niche: 'Historical Drama & Storytelling',
      schedule: '2 videos/day (19:00 PKT)',
      ctr: 8.4,
      retention: 64.2,
      status: 'Active',
    },
    {
      id: 'ch_2',
      name: 'V Toon Cartoons',
      handle: '@VToonCartoons',
      platform: 'YouTube & Reels',
      niche: '3D Fantasy & Comedy Shorts',
      schedule: '2 videos/day (20:30 PKT)',
      ctr: 7.9,
      retention: 61.5,
      status: 'Active',
    },
  ],
  guardrails: {
    bilingualMetadata: true,
    dailyTwoVideoRule: true,
    prePublishStrikeCheck: true,
    autoSafeZoneLock: true,
  },
};

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

function readLocalFallback() {
  try {
    if (fs.existsSync(MCN_FILE)) {
      return JSON.parse(fs.readFileSync(MCN_FILE, 'utf8'));
    }
  } catch {}
  return DEFAULT_MCN;
}

function writeLocalFallback(payload: unknown) {
  try {
    const dir = path.dirname(MCN_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(MCN_FILE, JSON.stringify(payload, null, 2), 'utf8');
  } catch {}
}

export async function GET() {
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('name', MCN_PROJECT_NAME)
        .limit(1);

      if (!error && data && data.length > 0) {
        const row = data[0];
        const rawPayload = row.data ?? row.payload ?? row.metadata ?? row.description;
        if (typeof rawPayload === 'string') {
          const parsed = JSON.parse(rawPayload);
          if (parsed && Array.isArray(parsed.channels)) {
            return NextResponse.json(parsed);
          }
        } else if (rawPayload && typeof rawPayload === 'object' && Array.isArray(rawPayload.channels)) {
          return NextResponse.json(rawPayload);
        }
      }
    } catch {}
  }

  return NextResponse.json(readLocalFallback());
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const payload = {
      channels: Array.isArray(body?.channels) ? body.channels : DEFAULT_MCN.channels,
      guardrails: body?.guardrails && typeof body.guardrails === 'object'
        ? body.guardrails
        : DEFAULT_MCN.guardrails,
    };

    const serialized = JSON.stringify(payload);
    let savedToSupabase = false;

    const supabase = getSupabase();
    if (supabase) {
      const { data: existing } = await supabase
        .from('projects')
        .select('id')
        .eq('name', MCN_PROJECT_NAME)
        .limit(1);

      if (existing && existing.length > 0) {
        const { error: updateErr } = await supabase
          .from('projects')
          .update({ description: serialized, status: 'Active' })
          .eq('id', existing[0].id);
        if (!updateErr) savedToSupabase = true;
      } else {
        const { error: insertErr } = await supabase
          .from('projects')
          .insert([{ name: MCN_PROJECT_NAME, description: serialized, status: 'Active' }]);
        if (!insertErr) savedToSupabase = true;
      }

      const channelCount = payload.channels.length;
      const latestChannel = payload.channels[channelCount - 1];
      await supabase.from('activity_logs').insert([
        {
          action: 'MCN_ROSTER_UPDATED',
          details: `Channels: ${channelCount}${latestChannel?.name ? ` | Latest: ${latestChannel.name}` : ''}`,
        },
      ]);
    }

    writeLocalFallback(payload);

    if (!savedToSupabase && !supabase) {
      return NextResponse.json({ ok: true, storage: 'local_fallback' });
    }

    return NextResponse.json({
      ok: true,
      storage: savedToSupabase ? 'supabase' : 'local_fallback',
    });
  } catch (err) {
    console.error('POST /api/mcn error:', err);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
