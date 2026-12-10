import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const MCN_FILE = path.join(process.cwd(), 'data', 'nexora-mcn.json');

const DEFAULT_MCN = {
  channels: [
    { id: 'ch_1', name: 'Dastaan-e-Fatah', handle: '@DastaanEFatah', platform: 'YouTube Shorts', niche: 'Historical Drama & Storytelling', schedule: '2 videos/day (19:00 PKT)', ctr: 8.4, retention: 64.2, status: 'Active' },
    { id: 'ch_2', name: 'V Toon Cartoons', handle: '@VToonCartoons', platform: 'YouTube & Reels', niche: '3D Fantasy & Comedy Shorts', schedule: '2 videos/day (20:30 PKT)', ctr: 7.9, retention: 61.5, status: 'Active' }
  ],
  guardrails: {
    bilingualMetadata: true,
    dailyTwoVideoRule: true,
    prePublishStrikeCheck: true,
    autoSafeZoneLock: true
  }
};

export async function GET() {
  try {
    if (fs.existsSync(MCN_FILE)) {
      return NextResponse.json(JSON.parse(fs.readFileSync(MCN_FILE, 'utf8')));
    }
  } catch {}
  return NextResponse.json(DEFAULT_MCN);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const dir = path.dirname(MCN_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(MCN_FILE, JSON.stringify(body, null, 2), 'utf8');
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
