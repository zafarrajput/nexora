import { NextRequest, NextResponse } from 'next/server';
import { inspectPayload } from '@/lib/securityGuard';
import { sbSelect, sbUpsert } from '@/lib/supabaseStore';

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const guard = inspectPayload(raw, 10_000);
  if (!guard.safe) {
    return NextResponse.json({ ok: false, error: guard.reason }, { status: 400 });
  }

  let body: { jobId?: string; status?: 'approved' | 'rejected' } = {};
  try {
    body = JSON.parse(raw) as { jobId?: string; status?: 'approved' | 'rejected' };
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  if (!body.jobId) {
    return NextResponse.json({ ok: false, error: 'jobId is required' }, { status: 400 });
  }

  const rows = await sbSelect<Record<string, unknown>>(
    'nexora_publish_jobs',
    `id=eq.${encodeURIComponent(body.jobId)}&select=*`
  );
  const job = rows?.[0];
  if (!job) {
    return NextResponse.json({ ok: false, error: 'Job not found' }, { status: 404 });
  }

  const nextStatus = body.status === 'rejected' ? 'rejected' : 'approved';
  const updated: Record<string, unknown> = {
    ...job,
    status: nextStatus,
    updated_at: new Date().toISOString(),
  };

  const ok = await sbUpsert('nexora_publish_jobs', [updated], 'id');
  return NextResponse.json({ ok, job: updated });
}