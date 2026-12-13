import { NextRequest, NextResponse } from 'next/server';

const MAX_BYTES = 200_000;
const SUSPICIOUS_PATTERNS = [
  /<script\b/i,
  /javascript:/i,
  /on\w+\s*=/i,
  /\b(union\s+select|drop\s+table|xp_cmdshell)\b/i,
  /\b(127\.0\.0\.1|localhost|169\.254\.169\.254|0\.0\.0\.0)\b/i,
];

export async function POST(req: NextRequest) {
  try {
    const raw = await req.text();
    if (Buffer.byteLength(raw, 'utf8') > MAX_BYTES) {
    return NextResponse.json(
      { safe: false, action: 'quarantine', reason: 'Payload exceeds size limit' },
      { status: 413 }
    );
  }

  const hits = SUSPICIOUS_PATTERNS.filter((re) => re.test(raw)).map((re) => re.source);
  if (hits.length > 0) {
    return NextResponse.json(
      { safe: false, action: 'block', reasons: hits },
      { status: 400 }
    );
  }

  return NextResponse.json({ safe: true, action: 'allow', checkedAt: new Date().toISOString() });
  } catch (err: unknown) {
    return NextResponse.json(
      { safe: false, action: 'error', reason: err instanceof Error ? err.message : 'Scan failed' },
      { status: 500 }
    );
  }
}