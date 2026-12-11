import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const BRAIN_FILE = path.join(process.cwd(), 'data', 'nexora-brain.json');
let memoryBrain: Record<string, unknown> = { status: 'ready', version: 1, totalSignals: 0 };

function readBrain() {
  try {
    if (fs.existsSync(BRAIN_FILE)) {
      memoryBrain = JSON.parse(fs.readFileSync(BRAIN_FILE, 'utf8'));
    }
  } catch {}
  return memoryBrain;
}

export async function GET() {
  return NextResponse.json(readBrain(), {
    headers: { 'Cache-Control': 'no-store, max-age=0' },
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const curr = readBrain();
    const nextState = {
      ...curr,
      ...(typeof body?.state === 'object' && body.state ? body.state : {}),
      lastSignal: body?.signal ?? null,
      totalSignals: (typeof curr.totalSignals === 'number' ? curr.totalSignals : 0) + 1,
      updatedAt: new Date().toISOString(),
    };
    memoryBrain = nextState;
    try {
      const dir = path.dirname(BRAIN_FILE);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(BRAIN_FILE, JSON.stringify(nextState, null, 2), 'utf8');
    } catch {
      // Vercel serverless filesystem is read-only; keep state in memory
    }
    return NextResponse.json({ ok: true, state: nextState });
  } catch {
    return NextResponse.json({ ok: false, state: readBrain() }, { status: 200 });
  }
}
