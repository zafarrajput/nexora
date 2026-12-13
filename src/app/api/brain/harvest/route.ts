import { NextRequest, NextResponse } from 'next/server';
import { evolveFromInteraction, recallLearnedKnowledge } from '@/lib/selfEvolve';

function validateCron(req: NextRequest): NextResponse | null {
  const secret = req.headers.get('x-cron-secret') || req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!process.env.CRON_SECRET || secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}

export async function GET(req: NextRequest) {
  const auth = validateCron(req);
  if (auth) return auth;

  const topics = [
    'AI video editing', 'YouTube Shorts retention', 'thumbnail CTR',
    'Pakistani wedding photography', 'Next.js deployment', 'Supabase',
    'webhook security', 'creator economy', 'podcast growth', 'SEO impressions',
  ];

  const learned = await recallLearnedKnowledge('trend harvest', '10');
  const harvested = topics.map((topic, i) => ({
    topic,
    rank: i + 1,
    source: 'public_trend_seed',
  }));

  return NextResponse.json({
    ok: true,
    harvestedCount: harvested.length,
    learnedCount: Array.isArray(learned) ? learned.length : 0,
    items: harvested,
  });
}

export async function POST(req: NextRequest) {
  const auth = validateCron(req);
  if (auth) return auth;

  let body: { topic?: string; note?: string } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const topic = (body.topic || 'trend harvest').trim();
  const note = (body.note || 'Manual harvest trigger').trim();

  await evolveFromInteraction({
    serviceKeyName: 'brain_harvest_post',
    queryTopic: topic,
    summary: note,
    outputPayload: { source: 'brain_harvest_post', topic, note },
  });

  return GET(req);
}