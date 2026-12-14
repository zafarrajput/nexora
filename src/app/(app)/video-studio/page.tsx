'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Film, ArrowLeft, Download, Camera } from 'lucide-react';

export default function VideoStudioPage() {
  const [headline, setHeadline] = useState('3-SECOND HOOK THAT DOUBLED RETENTION');
  const [subtext, setSubtext] = useState('NEXORA 3-Folder Studio');
  const [videoUrl, setVideoUrl] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const renderThumbnailPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 1280;
    canvas.height = 720;

    const grad = ctx.createLinearGradient(0, 0, 1280, 720);
    grad.addColorStop(0, '#090d18');
    grad.addColorStop(0.55, '#1e1b4b');
    grad.addColorStop(1, '#064e3b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 720);

    const drawOverlay = () => {
      ctx.fillStyle = 'rgba(5, 7, 13, 0.55)';
      ctx.fillRect(48, 48, 1184, 624);

      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(subtext.toUpperCase(), 96, 140);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 68px sans-serif';
      const words = headline.split(' ');
      let line = '';
      let y = 260;
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > 1060) {
          ctx.fillText(line, 96, y);
          line = w;
          y += 88;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, 96, y);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'nexora-thumbnail-1280x720.png';
      a.click();
    };

    if (photoUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, 1280, 720);
        drawOverlay();
      };
      img.src = photoUrl;
    } else {
      drawOverlay();
    }
  };

  const captureVideoFrame = () => {
    const v = videoRef.current;
    const canvas = canvasRef.current;
    if (!v || !canvas) return;
    canvas.width = v.videoWidth || 1280;
    canvas.height = v.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexora-frame-${Math.round(v.currentTime || 0)}s.png`;
    a.click();
  };

  return (
    <main className="min-h-screen bg-[#05070d] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-1 text-xs text-rose-200">
              <Film className="h-3.5 w-3.5" /> Real PNG Thumbnail &amp; Frame Studio
            </div>
            <h1 className="mt-2 text-2xl font-semibold text-white">NEXORA Video Clipper &amp; Thumbnail Renderer</h1>
<p className="mt-1 text-xs text-amber-300">Render worker offline: browser-local tools active.</p>
          </div>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:bg-white/10">
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
            <input value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Thumbnail headline" className="w-full rounded-xl border border-white/10 bg-[#060912] px-3.5 py-2 text-sm text-white" />
            <input value={subtext} onChange={(e) => setSubtext(e.target.value)} placeholder="Subtext / badge" className="w-full rounded-xl border border-white/10 bg-[#060912] px-3.5 py-2 text-sm text-white" />
            <label className="block text-xs text-slate-300">
              Face / Background Photo (optional)
              <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setPhotoUrl(URL.createObjectURL(f)); }} className="mt-1 block w-full text-xs text-slate-400" />
            </label>
            <button type="button" onClick={renderThumbnailPng} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-emerald-500 px-5 py-2.5 text-xs font-semibold text-slate-950">
              <Download className="h-4 w-4" /> Render &amp; Download 1280Ã—720 PNG
            </button>
          </div>

          <div className="space-y-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
            <label className="block text-xs text-slate-300">
              Load Video for Frame / Clip Inspection
              <input type="file" accept="video/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setVideoUrl(URL.createObjectURL(f)); }} className="mt-1 block w-full text-xs text-slate-400" />
            </label>
            {videoUrl && <video ref={videoRef} src={videoUrl} controls className="w-full rounded-xl border border-white/10" />}
            {videoUrl && (
              <button type="button" onClick={captureVideoFrame} className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs text-white hover:bg-white/20">
                <Camera className="h-4 w-4" /> Capture Current Frame PNG
              </button>
            )}
          </div>
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </div>
    <section className='mx-auto mt-6 max-w-6xl rounded-2xl border border-white/10 bg-[#090d18]/90 p-5 text-xs text-slate-200'>02 Â· Post-Suite Render â€” LUTs (Drama Warm / Historical / Crisp) Â· Pacing (0-3s hook, 1-2s cliffhanger) Â· Audio (-14 LUFS, VO ducking)</section>
</main>
  );
}
