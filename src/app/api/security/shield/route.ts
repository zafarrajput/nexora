import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const SHIELD_FILE = path.join(process.cwd(), 'data', 'nexora-shield.json');
const DEFAULT_STATE = {
  mode: 'NORMAL_ACTIVE',
  threatLevel: 8,
  blockedAttacks: 0,
  protectedUsersCount: 1,
  safeZoneReason: '',
  events: [] as Array<{ id: string; detail: string; time: string }>,
};

let memoryState = { ...DEFAULT_STATE };

function readShield() {
  try {
    if (fs.existsSync(SHIELD_FILE)) {
      memoryState = JSON.parse(fs.readFileSync(SHIELD_FILE, 'utf8'));
    }
  } catch {}
  return memoryState;
}

function writeShield(nextState: typeof DEFAULT_STATE) {
  memoryState = nextState;
  try {
    const dir = path.dirname(SHIELD_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(SHIELD_FILE, JSON.stringify(nextState, null, 2), 'utf8');
  } catch {
    // Vercel serverless filesystem is read-only; keep state in memory without crashing
  }
}

export async function GET() {
  return NextResponse.json(readShield(), {
    headers: { 'Cache-Control': 'no-store, max-age=0' },
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const curr = readShield();
    if (body.action === 'recover') {
      const nextState = { ...curr, mode: 'NORMAL_ACTIVE', threatLevel: 10, safeZoneReason: '' };
      writeShield(nextState);
      return NextResponse.json({ ok: true, state: nextState });
    }
    const nextState = {
      ...curr,
      mode: body.state?.mode || (body.mainAccountAttack ? 'SAFE_ZONE' : curr.mode),
      threatLevel: typeof body.state?.threatLevel === 'number' ? body.state.threatLevel : Math.min(100, (curr.threatLevel || 10) + 35),
      blockedAttacks: typeof body.state?.blockedAttacks === 'number' ? body.state.blockedAttacks : (curr.blockedAttacks || 0) + 1,
      safeZoneReason: body.state?.safeZoneReason || body.detail || 'Active Safe-Zone protection engaged',
      events: [{ id: String(Date.now()), detail: body.detail || 'Security signal processed', time: new Date().toISOString() }, ...(curr.events || [])].slice(0, 20),
    };
    writeShield(nextState);
    return NextResponse.json({ ok: true, state: nextState });
  } catch {
    return NextResponse.json({ ok: false, state: readShield() }, { status: 200 });
  }
}
