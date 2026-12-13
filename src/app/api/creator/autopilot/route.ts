import { NextRequest, NextResponse } from 'next/server';
import { inspectPayload } from '@/lib/securityGuard';
import { sbUpsert } from '@/lib/supabaseStore';

type Platform = 'youtube' | 'instagram' | 'facebook' | 'tiktok';

const ALL_PLATFORMS: Platform[] = ['youtube', 'instagram', 'facebook', 'tiktok'];

function buildPlatformPackage(niche: string, topic: string, platform: Platform) {
  const cleanTag = niche.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'creator';
  const isVertical = platform !== 'youtube';

  const title =
    platform === 'youtube'
      ? `${topic} | Complete Breakdown & Untold Facts`
      : `${topic} — Watch Till The End!`;

  const script = [
    `[00:00-00:04 HOOK]: Most people miss this crucial detail about ${topic}.`,
    `[00:04-00:25 CORE STORY]: Here is what actually happened in ${niche} and why it matters right now.`,
    `[00:25-00:45 VISUAL PROOF]: Show key timeline cutaways, high-contrast captions, and clean vocal pacing.`,
    platform === 'youtube'
      ? `[00:45-00:58 CTA]: Subscribe for the next deep-dive episode.`
      : `[00:45-00:55 CTA]: Follow and share if you want part 2.`,
  ].join('\n');

  const hashtags = [`#${cleanTag}`, `#${platform}`, '#viral', '#storytelling', '#trending2026'];
  const description = `${title}\n\n${script}\n\n${hashtags.join(' ')}`;

  return {
    platform,
    aspectRatio: isVertical ? '9:16' : '16:9',
    publishMode: platform === 'youtube' ? 'nexora_auto_publish' : 'creator_manual_upload',
    title,
    script,
    description,
    hashtags,
  };
}

export async function POST(req: NextRequest) {
  try {
    const raw = await req.text();
    const guard = inspectPayload(raw, 50_000);
    if (!guard.safe) {
      return NextResponse.json({ ok: false, error: guard.reason }, { status: 400 });
    }

  let body: {
    niche?: string;
    topic?: string;
    cloudMediaUrl?: string;
    assignedMemberEmail?: string;
    clientPhone?: string;
  } = {};
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const niche = (body.niche || 'Historical Storytelling').trim();
  const topic = (body.topic || 'The Untold Turning Point').trim();
  const placeholderMedia =
    body.cloudMediaUrl?.trim() || 'https://storage.nexora.cloud/pending-render.mp4';

  const packages = ALL_PLATFORMS.map((p) => buildPlatformPackage(niche, topic, p));
  const now = new Date().toISOString();

  const rows: Record<string, unknown>[] = packages.map((pkg, idx) => ({
    id: `auto_${Date.now()}_${idx}_${pkg.platform}`,
    platform: pkg.platform,
    title: pkg.title,
    cloud_media_url: placeholderMedia,
    client_phone: body.clientPhone ?? null,
    assigned_member_email: body.assignedMemberEmail ?? null,
    status: 'pending_approval',
    created_at: now,
    updated_at: now,
  }));

  const persisted = await sbUpsert('nexora_publish_jobs', rows, 'id');

  return NextResponse.json({
    ok: true,
    niche,
    topic,
    persistedToSupabase: persisted,
    packages,
  });
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Autopilot failed' },
      { status: 500 }
    );
  }
}