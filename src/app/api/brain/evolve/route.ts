import { NextRequest, NextResponse } from 'next/server';
import { recallLearnedKnowledge, evolveFromInteraction } from '@/lib/selfEvolve';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const service = searchParams.get('service') || 'creator-hq';
  const topic = searchParams.get('topic') || '';
  const state = await recallLearnedKnowledge(service, topic);
  return NextResponse.json({ ok: true, autonomousLearning: true, ...state });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const service = String(body.service || 'general');
    const topic = String(body.topic || 'general');
    const summary = String(body.summary || `Learned pattern for ${topic}`);
    const payload = typeof body.payload === 'object' && body.payload ? body.payload : {};

    const result = await evolveFromInteraction({
      serviceKeyName: service,
      queryTopic: topic,
      summary,
      outputPayload: payload,
    });
    const state = await recallLearnedKnowledge(service, topic);

    return NextResponse.json({
      ok: true,
      autonomousLearning: true,
      ...result,
      brainGeneration: state.brainGeneration,
      totalLearnedCount: state.totalLearnedCount,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Evolution sync error';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
