import { NextRequest, NextResponse } from 'next/server';
import { inspectPayload } from '@/lib/securityGuard';
import { sbSelect, sbUpsert } from '@/lib/supabaseStore';

type JobRow = {
  id: string;
  platform: string;
  title: string;
  cloud_media_url: string;
  client_phone?: string | null;
  assigned_member_email?: string | null;
  status: string;
  created_at: string;
  updated_at?: string;
};

async function getYouTubeAccessToken(): Promise<string | null> {
  const clientId = process.env.YOUTUBE_CLIENT_ID?.trim();
  const clientSecret = process.env.YOUTUBE_CLIENT_SECRET?.trim();
  const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN?.trim();

  if (!clientId || !clientSecret || !refreshToken) return null;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
    cache: 'no-store',
  }).catch(() => null);

  if (!res || !res.ok) return null;
  const data = (await res.json()) as { access_token?: string };
  return data.access_token ?? null;
}

export async function POST(req: NextRequest) {
  try {
    const raw = await req.text();
    const guard = inspectPayload(raw, 20_000);
    if (!guard.safe) {
      return NextResponse.json({ ok: false, error: guard.reason }, { status: 400 });
    }

    const body = JSON.parse(raw) as {
      jobId?: string;
      description?: string;
      tags?: string[];
      privacyStatus?: 'private' | 'unlisted' | 'public';
    };

    if (!body.jobId) {
      return NextResponse.json({ ok: false, error: 'jobId is required' }, { status: 400 });
    }

    // Early env validation: check YouTube credentials before touching the DB
    if (
      !process.env.YOUTUBE_CLIENT_ID?.trim() ||
      !process.env.YOUTUBE_CLIENT_SECRET?.trim() ||
      !process.env.YOUTUBE_REFRESH_TOKEN?.trim()
    ) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, and YOUTUBE_REFRESH_TOKEN must be set in environment',
        },
        { status: 503 }
      );
    }

    const rows = await sbSelect<JobRow>(
      'nexora_publish_jobs',
      `id=eq.${encodeURIComponent(body.jobId)}&select=*`
    );
    const job = rows?.[0];

    if (!job) {
      return NextResponse.json({ ok: false, error: 'Job not found in Supabase' }, { status: 404 });
    }
    if (job.platform !== 'youtube') {
      return NextResponse.json(
        { ok: false, error: 'Only YouTube jobs support direct auto-upload; other platforms are manual.' },
        { status: 400 }
      );
    }
    if (job.status !== 'approved') {
      return NextResponse.json(
        { ok: false, error: `Job must be approved first (current status: ${job.status})` },
        { status: 409 }
      );
    }
    if (!job.cloud_media_url || job.cloud_media_url.includes('pending-render.mp4')) {
      return NextResponse.json(
        { ok: false, error: 'Rendered cloud MP4 URL is not ready yet' },
        { status: 409 }
      );
    }

    const accessToken = await getYouTubeAccessToken();
    if (!accessToken) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Missing YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, or YOUTUBE_REFRESH_TOKEN in Vercel env',
        },
        { status: 503 }
      );
    }

    const mediaRes = await fetch(job.cloud_media_url, { cache: 'no-store' });
    if (!mediaRes.ok) {
      return NextResponse.json(
        { ok: false, error: `Failed to fetch rendered video (${mediaRes.status})` },
        { status: 502 }
      );
    }
    const videoBuffer = await mediaRes.arrayBuffer();

    const initRes = await fetch(
      'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json; charset=UTF-8',
          'X-Upload-Content-Type': 'video/mp4',
          'X-Upload-Content-Length': String(videoBuffer.byteLength),
        },
        body: JSON.stringify({
          snippet: {
            title: job.title.slice(0, 100),
            description: body.description || job.title,
            tags: body.tags || ['NEXORA'],
            categoryId: '22',
          },
          status: {
            privacyStatus: body.privacyStatus || 'private',
          },
        }),
      }
    );

    const uploadUrl = initRes.headers.get('location');
    if (!initRes.ok || !uploadUrl) {
      return NextResponse.json(
        { ok: false, error: `YouTube upload init failed (${initRes.status})` },
        { status: 502 }
      );
    }

    const uploadRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Length': String(videoBuffer.byteLength),
      },
      body: videoBuffer,
    });

    if (!uploadRes.ok) {
      return NextResponse.json(
        { ok: false, error: `YouTube video binary upload failed (${uploadRes.status})` },
        { status: 502 }
      );
    }

    const ytData = (await uploadRes.json()) as { id?: string };

    await sbUpsert(
      'nexora_publish_jobs',
      [
        {
          ...job,
          status: 'published',
          updated_at: new Date().toISOString(),
        },
      ],
      'id'
    );

    return NextResponse.json({
      ok: true,
      platform: 'youtube',
      youtubeVideoId: ytData.id ?? null,
      watchUrl: ytData.id ? `https://www.youtube.com/watch?v=${ytData.id}` : null,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'YouTube publish failed' },
      { status: 500 }
    );
  }
}