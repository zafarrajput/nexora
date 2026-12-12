import { NextRequest, NextResponse } from 'next/server';
import { inspectPayload } from '@/lib/securityGuard';

type PublishJob = {
  id: string;
  platform: 'youtube' | 'instagram' | 'facebook' | 'tiktok';
  title: string;
  cloudMediaUrl: string;
  clientPhone?: string;
  assignedMemberEmail?: string;
  status: 'queued' | 'rendering' | 'pending_approval' | 'approved' | 'published';
  createdAt: string;
};

const QUEUE_STORE: PublishJob[] = [];

export async function GET() {
  return NextResponse.json({
    mode: 'cloud-only',
    total: QUEUE_STORE.length,
    jobs: QUEUE_STORE,
  });
}

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const guard = inspectPayload(raw, 100_000);
  if (!guard.safe) {
    return NextResponse.json({ ok: false, error: guard.reason }, { status: 400 });
  }

  const body = JSON.parse(raw) as Partial<PublishJob>;
  if (!body.title || !body.cloudMediaUrl || !body.platform) {
    return NextResponse.json(
      { ok: false, error: 'platform, title, and cloudMediaUrl are required' },
      { status: 400 }
    );
  }

  const job: PublishJob = {
    id: `job_${Date.now()}`,
    platform: body.platform,
    title: body.title,
    cloudMediaUrl: body.cloudMediaUrl,
    clientPhone: body.clientPhone,
    assignedMemberEmail: body.assignedMemberEmail,
    status: 'pending_approval',
    createdAt: new Date().toISOString(),
  };

  QUEUE_STORE.unshift(job);
  return NextResponse.json({ ok: true, job }, { status: 201 });
}