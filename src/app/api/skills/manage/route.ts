import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const name = String(body?.name || 'custom-workflow').trim();
  const trigger = String(body?.trigger || 'On demand').trim();
  const instructions = String(body?.instructions || '').trim();

  const skillMd = [
    '---',
    `name: ${name}`,
    `trigger: ${trigger}`,
    'safe_mode: true',
    '---',
    '',
    `# ${name}`,
    '',
    instructions || 'Execute step-by-step with verification and fallback handling.',
  ].join('\n');

  return NextResponse.json({ ok: true, skillMd });
}