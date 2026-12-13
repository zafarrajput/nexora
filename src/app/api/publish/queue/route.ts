import { NextRequest, NextResponse } from 'next/server';
import { inspectPayload } from '@/lib/securityGuard';
import { sbSelect, sbUpsert } from '@/lib/supabaseStore';

type PublishJobRow = {
  id: string;
  platform: 'youtube' | 'instagram' | 'facebook' | 'tiktok';
  title: string;
  cloud_media_url: string;
  client_phone?: string | null;
  assigned_member_email?: string | null;
  status: 'queued' | 'rendering' | 'pending_approval' | 'approved' | 'published' | 'rejected';
  created_at: string;
  updated_at: string;
};

const FALLBACK_QUEUE: PublishJobRow[] = [];

export async function GET() {
  try {
    const rows = await sbSelect<PublishJobRow>(
      'nexora_publish_jobs',
      'select=*&order=created_at.desc&limit=100'
    );

    if (rows) {
      return NextResponse.json({ mode: 'supabase-cloud', total: rows.length, jobs: rows });
    }

    return NextResponse.json({
      mode: 'memory-fallback',
      total: FALLBACK_QUEUE.length,
      jobs: FALLBACK_QUEUE,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to read queue' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
  const raw = await req.text();
  const guard = inspectPayload(raw, 100_000);
  if (!guard.safe) {
    return NextResponse.json({ ok: false, error: guard.reason }, { status: 400 });
  }

  let body: Partial<{
    platform: PublishJobRow['platform'];
    title: string;
    cloudMediaUrl: string;
    clientPhone: string;
    assignedMemberEmail: string;
  }> = {};
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  if (!body.title || !body.cloudMediaUrl || !body.platform) {
    return NextResponse.json(
      { ok: false, error: 'platform, title, and cloudMediaUrl are required' },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const job: PublishJobRow = {
    id: `job_${Date.now()}`,
    platform: body.platform,
    title: body.title,
    cloud_media_url: body.cloudMediaUrl,
    client_phone: body.clientPhone ?? null,
    assigned_member_email: body.assignedMemberEmail ?? null,
    status: 'pending_approval',
    created_at: now,
    updated_at: now,
  };

  const saved = await sbUpsert('nexora_publish_jobs', [job as unknown as Record<string, unknown>], 'id');
  if (!saved) {
    FALLBACK_QUEUE.unshift(job);
  }

  return NextResponse.json(
    { ok: true, persisted: saved ? 'supabase-cloud' : 'memory-fallback', job },
    { status: 201 }
  );
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to queue job' },
      { status: 500 }
    );
  }
}