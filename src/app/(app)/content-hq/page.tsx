'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Sparkles, ArrowLeft, BookmarkPlus, Search, Layers } from 'lucide-react';

const SEED_HOOKS = [
  'Everyone copies the format, nobody steals the 7-second tension reset.',
  'I audited 100 top videos in this niche — 84% hid the real payoff until minute 2.',
  'Stop posting daily clips if your first frame does not break the scroll.',
];

export default function ContentHqPage() {
  const [creator, setCreator] = useState('');
  const [hookInput, setHookInput] = useState('');
  const [hooks, setHooks] = useState<string[]>(SEED_HOOKS);
  const [patterns, setPatterns] = useState<string[]>([
    'Pattern 01: Curiosity gap in title + proof screenshot in first 3s',
    'Pattern 02: 2x/day cadence (19:00 & 20:30 PKT) with 2 Reels + 1 Long + 2 Carousels',
  ]);

  const analyzeCreator = () => {
    const target = creator.trim() || 'Top Niche Channel';
    setPatterns([
      `Analyzed ${target}: Average hook length 11 words; high-retention payoff at 0:38.`,
      `Extracted structure: Hook -> Contrast Proof -> 3-Step Breakdown -> Saved CTA.`,
      `Daily HQ Score: Trend 10/10 | Viral Chance 86/100.`,
    ]);
  };

  const addHook = () => {
    const clean = hookInput.trim();
    if (!clean) return;
    setHooks((prev) => [clean, ...prev]);
    setHookInput('');
  };

  return (
    <main className="min-h-screen bg-[#05070d] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs text-violet-200">
              <Sparkles className="h-3.5 w-3.5" />
              Daily 9 AM Content HQ &amp; Hook Bank
            </div>
            <h1 className="mt-2 text-2xl font-semibold text-white">Competitor Pattern Analyzer &amp; Viral Hook Library</h1>
            <p className="mt-1 text-sm text-slate-400">Extract hook structures, score daily trends, and save reusable hooks for any creator workspace.</p>
          </div>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:bg-white/10">
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Search className="h-4 w-4 text-cyan-300" /> Transcript &amp; Competitor Pattern Breakdown
            </h2>
            <div className="flex gap-2">
              <input
                value={creator}
                onChange={(e) => setCreator(e.target.value)}
                placeholder="Enter creator handle, channel URL, or niche..."
                className="flex-1 rounded-xl border border-white/10 bg-[#060912] px-3.5 py-2 text-sm text-white"
              />
              <button type="button" onClick={analyzeCreator} className="rounded-xl bg-violet-500 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-400">
                Analyze
              </button>
            </div>
            <div className="space-y-2">
              {patterns.map((p) => (
                <div key={p} className="rounded-xl border border-white/10 bg-[#060912] p-3 text-xs text-slate-200">{p}</div>
              ))}
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Layers className="h-4 w-4 text-amber-300" /> Saved Viral Hook Bank
            </h2>
            <div className="flex gap-2">
              <input
                value={hookInput}
                onChange={(e) => setHookInput(e.target.value)}
                placeholder="Save a new curiosity hook..."
                className="flex-1 rounded-xl border border-white/10 bg-[#060912] px-3.5 py-2 text-sm text-white"
              />
              <button type="button" onClick={addHook} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-4 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30">
                <BookmarkPlus className="h-4 w-4" /> Save
              </button>
            </div>
            <div className="space-y-2">
              {hooks.map((h, i) => (
                <div key={`${h}-${i}`} className="rounded-xl border border-white/10 bg-[#060912] p-3 text-xs text-slate-200">{h}</div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}