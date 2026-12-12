'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Film,
  Scissors,
  Image as ImageIcon,
  FolderOpen,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  Sliders,
  Layers,
  Wand2,
} from 'lucide-react';

type Mode = 'auto-edit' | 'viral-clipper' | 'thumbnail-lab' | 'explainer-ad';

export default function VideoStudioPage() {
  const [mode, setMode] = useState<Mode>('auto-edit');
  const [rawFolder, setRawFolder] = useState('D:\\nexora\\raw-footage');
  const [refFolder, setRefFolder] = useState('D:\\nexora\\reference-style');
  const [exportFolder, setExportFolder] = useState('D:\\nexora\\export-ready');
  const [pacing, setPacing] = useState('High-Retention Fast Cuts (1.8s avg)');
  const [lut, setLut] = useState('Cinematic Teal & Warm Skin');
  const [aspect, setAspect] = useState('9:16 Vertical (Reels / Shorts)');
  const [topic, setTopic] = useState('');
  const [planOutput, setPlanOutput] = useState<string[]>([]);

  const generatePipeline = () => {
    const label = topic.trim() || 'Untitled Creator Project';
    if (mode === 'auto-edit') {
      setPlanOutput([
        `[01] Ingressed raw video & voice track from ${rawFolder}`,
        `[02] Matched pacing, zoom-punch cadence & transitions against ${refFolder}`,
        `[03] Applied ${pacing} + ${lut} color grade (${aspect})`,
        `[04] Auto-removed dead air, added bold retention captions & SFX risers`,
        `[05] Queued master render for "${label}" -> ${exportFolder}`,
      ]);
    } else if (mode === 'viral-clipper') {
      setPlanOutput([
        `[Clip 01 · 00:42–01:28] High-curiosity hook peak — Viral Score 91/100`,
        `[Clip 02 · 04:15–05:03] Contrarian insight + payoff — Viral Score 88/100`,
        `[Clip 03 · 08:10–08:55] Actionable step-by-step segment — Viral Score 85/100`,
        `[Format] Auto-reframed to ${aspect} with dynamic word-by-word captions -> ${exportFolder}`,
      ]);
    } else if (mode === 'thumbnail-lab') {
      setPlanOutput([
        `[01] Loaded creator face angles from ${rawFolder} & winning layouts from ${refFolder}`,
        `[02] Generated 3 high-contrast 3-word curiosity hooks for "${label}"`,
        `[03] Applied rim lighting, depth blur & mobile-feed legibility check`,
        `[04] Exported 1280x720 PNG variants -> ${exportFolder}`,
      ]);
    } else {
      setPlanOutput([
        `[01] Hook (0–3s): Pattern-interrupt question tailored for "${label}"`,
        `[02] Visuals: Faceless motion cards + B-roll overlays (${aspect})`,
        `[03] Voice & Music: Clean narration track + ${lut} visual polish`,
        `[04] CTA & Export: Ready for Reels, Shorts & Meta UGC Ads -> ${exportFolder}`,
      ]);
    }
  };

  return (
    <main className="min-h-screen bg-[#05070d] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-1 text-xs text-rose-200">
              <Film className="h-3.5 w-3.5" />
              NEXORA High-Level Video &amp; Thumbnail Studio
            </div>
            <h1 className="mt-2 text-2xl font-semibold text-white">
              3-Folder AI Video Editor, Viral Clipper &amp; Thumbnail Lab
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Raw + Reference + Export pipeline for high-retention edits, long-to-short clipping, thumbnails, and UGC explainers.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/studio" className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10">
              Classic Post-Suite
            </Link>
            <Link href="/" className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white hover:bg-white/10">
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { id: 'auto-edit' as const, title: 'AI Auto Video Editor', desc: 'Raw + Reference -> Export master edit', icon: Film },
            { id: 'viral-clipper' as const, title: 'Viral Long-to-Short Clipper', desc: 'Extract high-retention Reels & Shorts', icon: Scissors },
            { id: 'thumbnail-lab' as const, title: '3-Folder Thumbnail Lab', desc: 'Face + Reference -> CTR thumbnails', icon: ImageIcon },
            { id: 'explainer-ad' as const, title: 'Faceless Explainer & UGC', desc: 'Script, motion cues & Meta ad cuts', icon: Sparkles },
          ].map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-violet-400/50 bg-violet-500/15'
                    : 'border-white/10 bg-[#0b101d]/85 hover:border-white/25'
                }`}
              >
                <Icon className="h-4 w-4 text-violet-300" />
                <div className="mt-2.5 text-sm font-semibold text-white">{item.title}</div>
                <p className="mt-1 text-xs text-slate-400">{item.desc}</p>
              </button>
            );
          })}
        </div>

        {/* 3-Folder Mapping */}
        <div className="grid gap-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5 md:grid-cols-3">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <FolderOpen className="h-3.5 w-3.5 text-amber-300" />
              01 · Raw Footage / Face Folder
            </label>
            <input
              value={rawFolder}
              onChange={(e) => setRawFolder(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060912] px-3 py-2 text-xs text-white focus:border-violet-400/50 focus:outline-none"
            />
          </div>
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <Layers className="h-3.5 w-3.5 text-cyan-300" />
              02 · Reference Style Folder
            </label>
            <input
              value={refFolder}
              onChange={(e) => setRefFolder(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060912] px-3 py-2 text-xs text-white focus:border-violet-400/50 focus:outline-none"
            />
          </div>
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
              03 · Export Output Folder
            </label>
            <input
              value={exportFolder}
              onChange={(e) => setExportFolder(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060912] px-3 py-2 text-xs text-white focus:border-violet-400/50 focus:outline-none"
            />
          </div>
        </div>

        {/* Controls & Prompt */}
        <div className="space-y-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="flex items-center gap-1.5 text-xs text-slate-400">
                <Sliders className="h-3.5 w-3.5" /> Pacing &amp; Cut Cadence
              </label>
              <select
                value={pacing}
                onChange={(e) => setPacing(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060912] px-3 py-2 text-xs text-white"
              >
                <option>High-Retention Fast Cuts (1.8s avg)</option>
                <option>Documentary Storytelling Pacing</option>
                <option>Podcast / Talking-Head Punch-Ins</option>
                <option>Direct-Response Meta UGC Ad</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400">Color Grade / LUT Preset</label>
              <select
                value={lut}
                onChange={(e) => setLut(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060912] px-3 py-2 text-xs text-white"
              >
                <option>Cinematic Teal &amp; Warm Skin</option>
                <option>High-Contrast Viral Creator</option>
                <option>Clean Natural Studio Rec.709</option>
                <option>Moody Historical / Dramatic</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400">Target Aspect Ratio</label>
              <select
                value={aspect}
                onChange={(e) => setAspect(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060912] px-3 py-2 text-xs text-white"
              >
                <option>9:16 Vertical (Reels / Shorts)</option>
                <option>16:9 YouTube Widescreen (4K)</option>
                <option>1:1 / 4:5 Meta Feed Ad</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Describe video topic, reference creator style, or thumbnail text..."
              className="flex-1 rounded-xl border border-white/10 bg-[#060912] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/50 focus:outline-none"
            />
            <button
              type="button"
              onClick={generatePipeline}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-5 py-2.5 text-xs font-semibold text-white hover:brightness-110"
            >
              <Wand2 className="h-4 w-4" />
              Run Studio Pipeline
            </button>
          </div>

          {planOutput.length > 0 && (
            <div className="space-y-2 rounded-xl border border-emerald-400/25 bg-emerald-500/5 p-4">
              {planOutput.map((line) => (
                <div key={line} className="font-mono text-xs text-emerald-200">
                  {line}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}