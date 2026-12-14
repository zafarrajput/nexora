'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Film, Check } from 'lucide-react';
import { usePostSuite } from '@/features/studio/engine';
import { Button } from '@/components/ui';

const PRESETS = ['High-Tempo Dance', 'Cinematic Entrance', 'Formal Reception', 'Full Documentary'];

export default function PostSuiteView({ projectId }: { projectId: string }) {
  const { trendingSongs, autoPickTrending, applyColorLuts, smartPeakFlagging } = usePostSuite(projectId);
  const [musicMode, setMusicMode] = useState<'auto' | 'custom' | 'library'>(autoPickTrending ? 'auto' : 'library');
  const [preset, setPreset] = useState(PRESETS[0]);
  const [lutsOn, setLutsOn] = useState(Boolean(applyColorLuts));
  const [peaksOn, setPeaksOn] = useState(Boolean(smartPeakFlagging));
  const [statusMsg, setStatusMsg] = useState('');

  return (
    <section className="p-6 space-y-8">
      <header className="flex flex-wrap items-center gap-4">
        <Film size={28} className="text-accent" />
        <h1 className="text-2xl font-bold">NEXORA Post-Suite</h1>
        <p className="text-sm text-muted">Timeline &amp; XML Engine - Batch Color &amp; Retouch - Panoramic Spread Builder</p>
      </header>

      <section className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="card rounded-lg bg-surface p-6">
          <h3 className="font-semibold mb-4">Local Footage Selector</h3>
          <p className="text-sm text-muted">Multi-file / folder selector for raw video clips with instant local metadata and beat/energy analysis.</p>
          <Button className="mt-4 btn-primary w-full" onClick={() => setStatusMsg('Footage folder mode ready for local selection.')}>Select Footage Folder</Button>
        </div>

        <div className="card rounded-lg bg-surface p-6">
          <h3 className="font-semibold mb-4">Music System</h3>
          <label className="flex items-center gap-2 mb-2 text-sm">
            <input type="radio" name="music-mode" checked={musicMode === 'auto'} onChange={() => setMusicMode('auto')} className="w-4 h-4 accent-violet-500" /> Auto-Pick Trending Soundtrack
          </label>
          <label className="flex items-center gap-2 mb-2 text-sm">
            <input type="radio" name="music-mode" checked={musicMode === 'custom'} onChange={() => setMusicMode('custom')} className="w-4 h-4 accent-violet-500" /> Upload Custom Song(s)
          </label>
          <label className="flex items-center gap-2 mb-2 text-sm">
            <input type="radio" name="music-mode" checked={musicMode === 'library'} onChange={() => setMusicMode('library')} className="w-4 h-4 accent-violet-500" /> Pick Manually ({trendingSongs?.length ?? 0} tracks)
          </label>
          <p className="text-xs text-muted mt-2">Auto-Updating Trending Songs Catalog with local fallback.</p>
        </div>

        <div className="card rounded-lg bg-surface p-6">
          <h3 className="font-semibold mb-4">Pacing Presets</h3>
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map((item) => (
              <button key={item} type="button" onClick={() => setPreset(item)} className={preset === item ? 'btn-primary w-full rounded-lg py-2 text-xs' : 'btn-secondary w-full rounded-lg py-2 text-xs'}>
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="card rounded-lg bg-surface p-6">
          <h3 className="font-semibold mb-4">Optional Toggles</h3>
          <label className="flex items-center gap-2 mb-2 text-sm">
            <input type="checkbox" checked={lutsOn} onChange={(e) => setLutsOn(e.target.checked)} className="accent-violet-500" /> Apply Color LUTs (OFF by default)
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={peaksOn} onChange={(e) => setPeaksOn(e.target.checked)} className="accent-violet-500" /> Smart Audio Peak Flagging
          </label>
        </div>
      </section>

      <section className="mt-8 card rounded-lg bg-surface p-6">
        <h3 className="font-semibold mb-2">Quick Sound Check</h3>
        <p className="text-sm text-muted mb-4">Preset: <strong className="text-foreground">{preset}</strong> · Music: <strong className="text-foreground">{musicMode}</strong> · LUTs: <strong className="text-foreground">{lutsOn ? 'ON' : 'OFF'}</strong> · Peak Flagging: <strong className="text-foreground">{peaksOn ? 'ON' : 'OFF'}</strong></p>
        <div className="flex flex-wrap gap-2">
          <Button className="btn-primary" onClick={() => setStatusMsg(`Sound check armed with ${preset}.`)}>Start Quick Sound Check</Button>
          <Button className="btn-secondary" onClick={() => setStatusMsg(`MP4 render queue ready (${preset}).`)}>1-click Render MP4</Button>
        </div>
        {statusMsg && <p className="mt-3 flex items-center gap-1.5 text-xs text-success"><Check size={14} /> {statusMsg}</p>}
      </section>
    </section>
  );
}
