import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import path from 'node:path';

const execFileAsync = promisify(execFile);

const SUPABASE_URL = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const BUCKET = process.env.SUPABASE_MEDIA_BUCKET || 'nexora-media';
const POLL_MS = Number(process.env.WORKER_POLL_MS || 15000);

function assertEnv() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }
}

async function fetchPendingJobs() {
  const url = `${SUPABASE_URL}/rest/v1/nexora_publish_jobs?cloud_media_url=like.*pending-render*&status=in.(queued,pending_approval)&select=*&limit=5`;
  const res = await fetch(url, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
  });
  if (!res.ok) return [];
  return res.json();
}

async function updateJob(id, patch) {
  await fetch(`${SUPABASE_URL}/rest/v1/nexora_publish_jobs?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ ...patch, updated_at: new Date().toISOString() }),
  });
}

async function uploadToStorage(objectPath, fileBuffer) {
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${objectPath}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'video/mp4',
      'x-upsert': 'true',
    },
    body: fileBuffer,
  });
  if (!res.ok) throw new Error(`Storage upload failed: ${res.status}`);
  return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${objectPath}`;
}

async function renderSampleMp4(job, outFile) {
  const aspect = job.platform === 'youtube' ? '1280x720' : '720x1280';
  const safeTitle = String(job.title || 'NEXORA').replace(/[':]/g, '').slice(0, 48);
  await execFileAsync('ffmpeg', [
    '-y',
    '-f', 'lavfi',
    '-i', `color=c=0x0f172a:s=${aspect}:d=6:r=24`,
    '-vf', `drawtext=text='${safeTitle}':fontcolor=white:fontsize=36:x=(w-text_w)/2:y=(h-text_h)/2`,
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    outFile,
  ]);
}

async function tick() {
  const jobs = await fetchPendingJobs();
  for (const job of jobs) {
    const tmpDir = '/tmp/nexora-render';
    await fs.mkdir(tmpDir, { recursive: true });
    const outFile = path.join(tmpDir, `${job.id}.mp4`);
    try {
      await updateJob(job.id, { status: 'rendering' });
      await renderSampleMp4(job, outFile);
      const buf = await fs.readFile(outFile);
      const publicUrl = await uploadToStorage(`renders/${job.id}.mp4`, buf);
      await updateJob(job.id, { cloud_media_url: publicUrl, status: 'pending_approval' });
      console.log('RENDERED_OK', job.id, publicUrl);
    } catch (err) {
      console.error('RENDER_FAIL', job.id, err);
      await updateJob(job.id, { status: 'queued' });
    } finally {
      await fs.rm(outFile, { force: true }).catch(() => {});
    }
  }
}

function startQueueWorker() {
  console.log('NEXORA_CLOUD_RENDER_WORKER_STARTED');
  tick().catch((err) => console.error('First tick failed:', err.message));
  setInterval(tick, POLL_MS);
}

export { startQueueWorker };

// When run directly (not imported), start immediately
if (import.meta.url === `file://${process.argv[1]}`) {
  assertEnv();
  startQueueWorker();
}