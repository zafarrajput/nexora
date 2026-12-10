// src/features/studio/view.tsx — NEXORA Post-Suite UI (Next.js App Router)
'use client';

import Link from 'next/link';
import { Film } from 'lucide-react';
import { usePostSuite } from '@/features/studio/engine';
import { useProject } from '@/lib/store';
import { Button } from '@/components/ui';

export default function PostSuiteView({ projectId }: { projectId: string }) {
  const { project, trendingSongs, autoPickTrending, applyColorLuts, smartPeakFlagging } = usePostSuite(projectId);

  return (
    <section className="p-6 space-y-8">
      <header className="flex items-center gap-4">
        <Film size={28} className="text-accent" />
        <h1 className="text-2xl font-bold">NEXORA Post-Suite</h1>
        <p className="text-sm text-muted">Timeline & XML Engine • Batch Color & Retouch • Panoramic Spread Builder</p>
      </header>

      {/* Timeline & XML Engine tab */}
      <section className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Clip selector */}
        <div className="card rounded-lg bg-surface p-6">
          <h3 className="font-semibold mb-4">Local Footage Selector</h3>
          <p className="text-sm text-muted">Multi-file / folder selector for raw video clips with instant local metadata and beat/energy analysis (Web Audio API / HTML5 Canvas).</p>
          <Button className="mt-2 btn-primary w-full">Select Footage Folder</Button>
        </div>

        {/* Music system */}
        <div className="card rounded-lg bg-surface p-6">
          <h3 className="font-semibold mb-4">Music System</h3>
          <label className="flex items-center gap-2 mb-2">
            <input type="radio" name="music-mode" checked={autoPickTrending} onChange={() => {/* setAutoPickTrending(false) */}} className="w-4 h-4 border-2 border-accent rounded bg-transparent" /> Auto-Pick Trending Soundtrack (selected by default)
          </label>
          <label className="flex items-center gap-2 mb-2">
            <input type="radio" name="music-mode" onChange={() => {/* setAutoPickTrending(false) */}} className="w-4 h-4 border-2 border-accent rounded bg-transparent" /> Upload Custom Song(s)
          </label>
          <label className="flex items-center gap-2 mb-2">
            <input type="radio" name="music-mode" onChange={() => {/* setAutoPickTrending(false) */}} className="w-4 h-4 border-2 border-accent rounded bg-transparent" /> Pick Manually from Trending Library
          </label>
          <p className="text-xs text-muted mt-2">Auto-Updating Trending Songs Catalog: live-syncing (Supabase + local fallback + remote JSON manifest). Owner Admin can "Manage Trending Songs".</p>
        </div>

        {/* Pacing Presets */}
        <div className="card rounded-lg bg-surface p-6">
          <h3 className="font-semibold mb-4">Pacing Presets</h3>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-secondary w-full rounded-lg py-2 text-sm">High-Tempo Dance</button>
            <button className="btn-secondary w-full rounded-lg py-2 text-sm">Cinematic Entrance</button>
            <button className="btn-secondary w-full rounded-lg py-2 text-sm">Formal Reception</button>
            <button className="btn-secondary w-full rounded-lg py-2 text-sm">Full Documentary</button>
          </div>
        </div>

        {/* Toggle switches */}
        <div className="card rounded-lg bg-surface p-6">
          <h3 className="font-semibold mb-4">Optional Toggles</h3>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={applyColorLuts} onChange={() => {/* toggleColorLuts() */}} /> Apply Color LUTs (OFF by default)
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={smartPeakFlagging} onChange={() => {/* togglePeakFlagging() */}} /> Smart Audio Peak Flagging
          </label>
        </div>
      </section>

      {/* Quick Preview Mode */}
      <section className="mt-8 card rounded-lg bg-surface p-6">
        <h3 className="font-semibold mb-4">Quick Sound Check</h3>
        <p className="text-sm text-muted mb-4">Direct MP4 / Quick Preview Mode: 1-click browser render with automatic music ducking (-20 dB) during detected speech/peak moments.</p>
        <Button className="btn-primary w-full mb-2">Start Quick Sound Check</Button>
        <Button className="btn-secondary w-full">1-click Render MP4</Button>
      </section>
    </section>
  );
}