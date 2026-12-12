import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get('authorization');

  if (secret && authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const origin = req.nextUrl.origin;
  const res = await fetch(`${origin}/api/sentinel/evolve`, { cache: 'no-store' });
  const report = await res.json();

  const webhookUrl = process.env.MONITOR_WEBHOOK_URL;
  if (!res.ok && webhookUrl) {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: `NEXORA Sentinel ALERT: ${JSON.stringify(report)}`,
      }),
    }).catch(() => {});
  }

  return NextResponse.json({ ok: res.ok, report }, { status: res.ok ? 200 : 503 });
}