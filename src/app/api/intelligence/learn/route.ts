import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
const BRAIN_FILE = path.join(process.cwd(), 'data', 'nexora-brain.json');
export async function GET() { try { if (fs.existsSync(BRAIN_FILE)) return NextResponse.json(JSON.parse(fs.readFileSync(BRAIN_FILE, 'utf8'))); } catch {} return NextResponse.json({ status: 'ready', version: 1, totalSignals: 0 }); }
export async function POST(req: Request) { try { const body = await req.json(); const dir = path.dirname(BRAIN_FILE); if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(BRAIN_FILE, JSON.stringify({ ...body.state, lastSignal: body.signal }, null, 2), 'utf8'); return NextResponse.json({ ok: true }); } catch { return NextResponse.json({ ok: false }, { status: 200 }); } }
