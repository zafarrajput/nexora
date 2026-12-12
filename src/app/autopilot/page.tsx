'use client';

import { useEffect, useState } from 'react';

type Job = {
  id: string;
  platform: 'youtube' | 'instagram' | 'facebook' | 'tiktok';
  title: string;
  cloud_media_url: string;
  status: string;
  created_at: string;
};

export default function AutopilotPage() {
  const [niche, setNiche] = useState('Dastaan-e-Fatah Historical Shorts');
  const [topic, setTopic] = useState('Untold Fort Siege');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function loadJobs() {
    const res = await fetch('/api/publish/queue', { cache: 'no-store' });
    const data = await res.json();
    setJobs(Array.isArray(data.jobs) ? data.jobs : []);
  }

  useEffect(() => {
    loadJobs();
  }, []);

  async function generateAll() {
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/creator/autopilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ niche, topic }),
      });
      const data = await res.json();
      setMsg(data.ok ? '4-platform jobs queued for cloud render.' : data.error || 'Failed');
      await loadJobs();
    } finally {
      setBusy(false);
    }
  }

  async function approveJob(jobId: string) {
    setBusy(true);
    try {
      const res = await fetch('/api/publish/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId, status: 'approved' }),
      });
      const data = await res.json();
      setMsg(data.ok ? `Approved ${jobId}` : data.error || 'Approve failed');
      await loadJobs();
    } finally {
      setBusy(false);
    }
  }

  async function publishYouTube(jobId: string) {
    setBusy(true);
    try {
      const res = await fetch('/api/publish/youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId, privacyStatus: 'private' }),
      });
      const data = await res.json();
      setMsg(
        data.ok
          ? `Published to YouTube: ${data.watchUrl || data.youtubeVideoId}`
          : data.error || 'YouTube upload failed'
      );
      await loadJobs();
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6 text-white">
      <h1 className="text-2xl font-bold">NEXORA Autopilot &amp; Publish Control</h1>
      <div className="grid gap-3 md:grid-cols-3">
        <input
          className="rounded border border-white/20 bg-black/40 p-2"
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          placeholder="Channel / Niche"
        />
        <input
          className="rounded border border-white/20 bg-black/40 p-2"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Video Topic"
        />
        <button
          disabled={busy}
          onClick={generateAll}
          className="rounded bg-emerald-600 px-4 py-2 font-semibold hover:bg-emerald-500 disabled:opacity-50"
        >
          {busy ? 'Working...' : 'Generate 4-Platform Jobs'}
        </button>
      </div>
      {msg && <p className="rounded bg-white/10 p-3 text-sm">{msg}</p>}
      <div className="space-y-3">
        {jobs.map((job) => {
          const isRendered = job.cloud_media_url && !job.cloud_media_url.includes('pending-render');
          return (
            <div
              key={job.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded border border-white/15 bg-white/5 p-4"
            >
              <div>
                <div className="text-xs uppercase opacity-75">
                  {job.platform} • {job.status}
                </div>
                <div className="font-semibold">{job.title}</div>
                <div className="break-all text-xs opacity-70">{job.cloud_media_url}</div>
              </div>
              <div className="flex gap-2">
                {isRendered && (
                  <a
                    href={job.cloud_media_url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded border border-white/30 px-3 py-1.5 text-sm"
                  >
                    Preview MP4
                  </a>
                )}
                {job.status !== 'approved' && job.status !== 'published' && (
                  <button
                    disabled={busy}
                    onClick={() => approveJob(job.id)}
                    className="rounded bg-amber-600 px-3 py-1.5 text-sm font-semibold"
                  >
                    Approve
                  </button>
                )}
                {job.platform === 'youtube' && job.status === 'approved' && (
                  <button
                    disabled={busy}
                    onClick={() => publishYouTube(job.id)}
                    className="rounded bg-red-600 px-3 py-1.5 text-sm font-semibold"
                  >
                    Publish YouTube
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}