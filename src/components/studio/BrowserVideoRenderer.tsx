'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Film,
  Play,
  Download,
  ImagePlus,
  Music,
  Sparkles,
  Trash2,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

interface SlideAsset {
  id: string;
  name: string;
  url: string;
  img: HTMLImageElement;
}

const PRESETS = {
  dastaan: {
    label: 'Dastaan-e-Fatah (9:16 Drama)',
    bgTop: '#161124',
    bgBottom: '#2d1c10',
    accent: '#f59e0b',
    badge: 'DASTAAN-E-FATAH • 19:00 PKT',
    hook: 'The Untold Strategy That Changed History...',
    captions:
      '0-3s: Most people never heard what really happened behind the fortress walls.\n3-7s: تاریخ کا وہ پوشیدہ فیصلہ جس نے پوری سلطنت کا رخ بدل دیا۔\n7-11s: Watch till the final second — follow Dastaan-e-Fatah for daily episodes.',
  },
  vtoon: {
    label: 'V Toon Cartoons (9:16 Comedy)',
    bgTop: '#130f2e',
    bgBottom: '#28113b',
    accent: '#a855f7',
    badge: 'V TOON CARTOONS • 20:30 PKT',
    hook: 'Baby Dragon Entered the Wrong Street Market!',
    captions:
      '0-3s: Wait till you see what the purple baby dragon hid inside the basket!\n3-7s: بازار میں ننھے ڈریگن کی شرارت نے سب کو حیران کر دیا!\n7-11s: Subscribe to V Toon Cartoons for 2x daily comedy shorts!',
  },
};

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export default function BrowserVideoRenderer() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [aspect, setAspect] = useState<'9:16' | '16:9'>('9:16');
  const [durationSec, setDurationSec] = useState<number>(10);
  const [badgeText, setBadgeText] = useState<string>(PRESETS.dastaan.badge);
  const [hookText, setHookText] = useState<string>(PRESETS.dastaan.hook);
  const [captionsText, setCaptionsText] = useState<string>(PRESETS.dastaan.captions);
  const [bgTop, setBgTop] = useState<string>(PRESETS.dastaan.bgTop);
  const [bgBottom, setBgBottom] = useState<string>(PRESETS.dastaan.bgBottom);
  const [accent, setAccent] = useState<string>(PRESETS.dastaan.accent);

  const [slides, setSlides] = useState<SlideAsset[]>([]);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [rendering, setRendering] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [downloadUrl, setDownloadUrl] = useState<string>('');
  const [downloadExt, setDownloadExt] = useState<string>('webm');
  const [statusMsg, setStatusMsg] = useState<string>('');

  const width = aspect === '9:16' ? 720 : 1280;
  const height = aspect === '9:16' ? 1280 : 720;

  const applyPreset = (key: 'dastaan' | 'vtoon') => {
    const p = PRESETS[key];
    setBadgeText(p.badge);
    setHookText(p.hook);
    setCaptionsText(p.captions);
    setBgTop(p.bgTop);
    setBgBottom(p.bgBottom);
    setAccent(p.accent);
  };

  const handleImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const loaded: SlideAsset[] = [];
    for (const file of files) {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.src = url;
      await new Promise<void>((res) => {
        img.onload = () => res();
        img.onerror = () => res();
      });
      loaded.push({ id: `${Date.now()}-${Math.random()}`, name: file.name, url, img });
    }
    setSlides((prev) => [...prev, ...loaded]);
    e.target.value = '';
  };

  const removeSlide = (id: string) => {
    setSlides((prev) => prev.filter((s) => s.id !== id));
  };

  const drawFrame = (ctx: CanvasRenderingContext2D, elapsedSec: number, totalSec: number) => {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, bgTop);
    grad.addColorStop(1, bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Draw uploaded slide with smooth Ken Burns zoom/pan if available
    if (slides.length > 0) {
      const perSlide = totalSec / slides.length;
      const idx = Math.min(slides.length - 1, Math.floor(elapsedSec / perSlide));
      const localT = (elapsedSec % perSlide) / perSlide;
      const slide = slides[idx];

      if (slide?.img?.width) {
        const scaleBase = Math.max(w / slide.img.width, h / slide.img.height);
        const zoom = 1 + localT * 0.1;
        const drawW = slide.img.width * scaleBase * zoom;
        const drawH = slide.img.height * scaleBase * zoom;
        const offsetX = (w - drawW) / 2 + Math.sin(localT * Math.PI) * 14;
        const offsetY = (h - drawH) / 2;

        ctx.save();
        ctx.globalAlpha = 0.88;
        ctx.drawImage(slide.img, offsetX, offsetY, drawW, drawH);
        ctx.restore();
      }
    } else {
      // Subtle animated glow orb when no image is uploaded
      const pulse = 0.5 + 0.5 * Math.sin(elapsedSec * 2.2);
      const rad = ctx.createRadialGradient(w * 0.5, h * 0.42, 20, w * 0.5, h * 0.42, w * 0.65);
      rad.addColorStop(0, `${accent}44`);
      rad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rad;
      ctx.globalAlpha = 0.65 + pulse * 0.25;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }

    // Dark cinematic vignette for crisp text readability
    const vignette = ctx.createLinearGradient(0, 0, 0, h);
    vignette.addColorStop(0, 'rgba(5, 7, 14, 0.72)');
    vignette.addColorStop(0.45, 'rgba(5, 7, 14, 0.22)');
    vignette.addColorStop(1, 'rgba(5, 7, 14, 0.86)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    // Top Channel Badge
    if (badgeText.trim()) {
      ctx.save();
      ctx.font = 'bold 22px sans-serif';
      const badgeW = Math.min(w - 80, ctx.measureText(badgeText).width + 44);
      const badgeX = (w - badgeW) / 2;
      const badgeY = aspect === '9:16' ? 76 : 44;

      ctx.fillStyle = 'rgba(15, 18, 32, 0.85)';
      ctx.beginPath();
      ctx.roundRect(badgeX, badgeY, badgeW, 44, 22);
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeText, w / 2, badgeY + 22);
      ctx.restore();
    }

    // Main Hook Headline
    if (hookText.trim()) {
      ctx.save();
      ctx.font = aspect === '9:16' ? '800 44px sans-serif' : '800 46px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 14;
      const lines = wrapLines(ctx, hookText, w - 100);
      const startY = aspect === '9:16' ? 210 : 155;
      lines.forEach((line, i) => {
        ctx.fillText(line, w / 2, startY + i * 54);
      });
      ctx.restore();
    }

    // Timed Bilingual Captions Card at bottom
    const rawLines = captionsText
      .split('\n')
      .map((l) => l.replace(/^\d+\s*-\s*\d+s:\s*/i, '').trim())
      .filter(Boolean);

    if (rawLines.length > 0) {
      const segDur = totalSec / rawLines.length;
      const activeIdx = Math.min(rawLines.length - 1, Math.floor(elapsedSec / segDur));
      const activeCaption = rawLines[activeIdx];

      ctx.save();
      ctx.font = 'bold 30px sans-serif';
      const capLines = wrapLines(ctx, activeCaption, w - 120);
      const boxH = capLines.length * 42 + 44;
      const boxW = w - 72;
      const boxX = 36;
      const boxY = h - boxH - (aspect === '9:16' ? 110 : 54);

      ctx.fillStyle = 'rgba(10, 12, 22, 0.88)';
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 20);
      ctx.fill();
      ctx.strokeStyle = `${accent}99`;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      capLines.forEach((line, i) => {
        ctx.fillText(line, w / 2, boxY + 42 + i * 42);
      });
      ctx.restore();
    }

    // Progress Bar at very bottom
    const pct = Math.min(1, elapsedSec / totalSec);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(0, h - 10, w, 10);
    ctx.fillStyle = accent;
    ctx.fillRect(0, h - 10, w * pct, 10);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) drawFrame(ctx, 0.5, durationSec);
  });

  const handleRenderVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
      setDownloadUrl('');
    }

    setRendering(true);
    setProgress(0);
    setStatusMsg('Rendering directly in your browser (0 server cost, no extensions)...');

    try {
      const fps = 30;
      const stream = canvas.captureStream(fps);

      let audioCtx: AudioContext | null = null;
      let audioSource: AudioBufferSourceNode | null = null;

      if (audioFile) {
        const arrayBuf = await audioFile.arrayBuffer();
        audioCtx = new AudioContext();
        const decoded = await audioCtx.decodeAudioData(arrayBuf);
        const dest = audioCtx.createMediaStreamDestination();
        audioSource = audioCtx.createBufferSource();
        audioSource.buffer = decoded;
        audioSource.loop = true;
        audioSource.connect(dest);
        dest.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
      }

      const preferredTypes = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
        'video/mp4',
      ];
      const mimeType =
        preferredTypes.find((t) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)) ||
        '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_500_000 })
        : new MediaRecorder(stream);

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const donePromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () => {
          resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
        };
      });

      recorder.start(200);
      if (audioSource) audioSource.start(0);

      const startTime = performance.now();
      const totalMs = durationSec * 1000;

      await new Promise<void>((resolve) => {
        const step = () => {
          const elapsedMs = performance.now() - startTime;
          const elapsedSec = Math.min(durationSec, elapsedMs / 1000);
          drawFrame(ctx, elapsedSec, durationSec);
          setProgress(Math.min(100, Math.round((elapsedMs / totalMs) * 100)));

          if (elapsedMs < totalMs) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(step);
      });

      recorder.stop();
      if (audioSource) {
        try {
          audioSource.stop();
        } catch {}
      }
      if (audioCtx) {
        try {
          await audioCtx.close();
        } catch {}
      }

      const blob = await donePromise;
      const outUrl = URL.createObjectURL(blob);
      setDownloadUrl(outUrl);
      setDownloadExt(mimeType.includes('mp4') ? 'mp4' : 'webm');
      setProgress(100);
      setStatusMsg('Video rendered! Click Download Video below to save to your device.');
    } catch (err: any) {
      setStatusMsg(`Render error: ${err?.message || 'Please try again in Chrome or Edge.'}`);
    } finally {
      setRendering(false);
    }
  };

  return (
    <section className="mb-8 rounded-2xl border border-accent/40 bg-panel p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-3 border-b border-line pb-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            BUILT-IN BROWSER RENDER ENGINE • $0 API COST
          </p>
          <h2 className="mt-1 flex items-center gap-2 text-xl font-bold text-white">
            <Film size={20} className="text-accent" /> Free Video Maker &amp; Direct Renderer
          </h2>
          <p className="mt-1 text-xs text-muted">
            Create and render ready-to-upload Shorts or 16:9 videos directly inside NEXORA — no
            browser extensions, external apps, or API fees required.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => applyPreset('dastaan')}
            className="rounded-xl border border-line bg-background px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-accent"
          >
            Dastaan-e-Fatah Preset
          </button>
          <button
            type="button"
            onClick={() => applyPreset('vtoon')}
            className="rounded-xl border border-line bg-background px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-accent"
          >
            V Toon Preset
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-muted">Format / Aspect Ratio</label>
              <select
                value={aspect}
                onChange={(e) => setAspect(e.target.value as '9:16' | '16:9')}
                className="w-full rounded-xl border border-line bg-background px-3 py-2 text-sm text-white focus:border-accent focus:outline-none"
              >
                <option value="9:16">9:16 Vertical Short (720×1280)</option>
                <option value="16:9">16:9 YouTube Video (1280×720)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted">Duration (Seconds)</label>
              <input
                type="number"
                min={3}
                max={60}
                value={durationSec}
                onChange={(e) => setDurationSec(Math.max(3, Math.min(60, Number(e.target.value) || 10)))}
                className="w-full rounded-xl border border-line bg-background px-3 py-2 text-sm text-white focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-muted">Top Channel Badge</label>
            <input
              type="text"
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              className="w-full rounded-xl border border-line bg-background px-3 py-2 text-sm text-white focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-muted">Main Hook Headline</label>
            <input
              type="text"
              value={hookText}
              onChange={(e) => setHookText(e.target.value)}
              className="w-full rounded-xl border border-line bg-background px-3 py-2 text-sm text-white focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-muted">
              Timed Bilingual Captions (One scene per line — English &amp; Urdu supported)
            </label>
            <textarea
              rows={4}
              value={captionsText}
              onChange={(e) => setCaptionsText(e.target.value)}
              className="w-full rounded-xl border border-line bg-background px-3 py-2 text-sm text-white focus:border-accent focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-background/70 px-3 py-2.5 text-xs font-medium text-slate-200 transition hover:border-accent">
              <ImagePlus size={16} className="text-accent" />
              <span>Add Scene Images ({slides.length})</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImagesUpload}
                className="hidden"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-background/70 px-3 py-2.5 text-xs font-medium text-slate-200 transition hover:border-accent">
              <Music size={16} className="text-accent" />
              <span className="truncate">
                {audioFile ? audioFile.name : 'Attach Voiceover / Music (Optional)'}
              </span>
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>

          {slides.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {slides.map((s) => (
                <span
                  key={s.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-background px-2.5 py-1 text-xs text-slate-300"
                >
                  <span className="max-w-[140px] truncate">{s.name}</span>
                  <button
                    type="button"
                    onClick={() => removeSlide(s.id)}
                    className="text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 size={13} />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              disabled={rendering}
              onClick={handleRenderVideo}
              className="btn-primary inline-flex items-center gap-2"
            >
              {rendering ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Rendering {progress}%...
                </>
              ) : (
                <>
                  <Play size={16} /> Render Video Free
                </>
              )}
            </button>

            {downloadUrl && (
              <a
                href={downloadUrl}
                download={`nexora-video-${Date.now()}.${downloadExt}`}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
              >
                <Download size={16} /> Download Video (.{downloadExt})
              </a>
            )}
          </div>

          {statusMsg && (
            <p className="flex items-center gap-1.5 text-xs text-emerald-300">
              <CheckCircle2 size={14} /> {statusMsg}
            </p>
          )}
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-background/80 p-4 lg:col-span-5">
          <div className="mb-2 flex items-center gap-1.5 text-xs text-muted">
            <Sparkles size={13} className="text-accent" /> Live Render Preview ({aspect})
          </div>
          <canvas
            ref={canvasRef}
            className="max-h-[420px] w-auto rounded-xl border border-white/10 shadow-2xl"
          />
        </div>
      </div>
    </section>
  );
}
