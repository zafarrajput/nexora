import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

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
      status: 'Active'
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
      status: 'Active'
    }
  ],
  guardrails: {
    bilingualMetadata: true,
    dailyTwoVideoRule: true,
    prePublishStrikeCheck: true,
    autoSafeZoneLock: true
  }
};

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function GET() {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { ...DEFAULT_MCN, storage: 'local_fallback' },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const { data, error } = await supabase
    .from('mcn_state')
    .select('payload')
    .eq('id', 'default')
    .maybeSingle();

  if (error || !data?.payload) {
    return NextResponse.json(
      { ...DEFAULT_MCN, storage: 'local_fallback' },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }

  return NextResponse.json(
    { ...data.payload, storage: 'supabase' },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const supabase = getSupabaseAdmin();

    if (!supabase) {
      return NextResponse.json(
        { ok: true, storage: 'local_fallback' },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const { error } = await supabase
      .from('mcn_state')
      .upsert({
        id: 'default',
        payload: body,
        updated_at: new Date().toISOString()
      });

    if (error) {
      return NextResponse.json(
        { ok: true, storage: 'local_fallback', error: error.message },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    return NextResponse.json(
      { ok: true, storage: 'supabase' },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, storage: 'local_fallback' },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
