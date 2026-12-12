'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Sparkles, ArrowLeft, Search, BookmarkPlus } from 'lucide-react';

export default function ContentHqPage() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<{ title?: string; author?: string; transcriptExcerpt?: string; scores?: { trend?: string; viralChance?: string; cadence?: string } } | null>(null);
  const [hooks, setHooks] = useState<string[]>([
    'Everyone copies the format, nobody steals the 7-second tension reset.',
    'Stop posting daily clips if your first frame does not break the scroll.',
  ]);
  const [newHook, setNewHook] = useState('');
  const [loading, setLoading] = useState(false);

  const runAnalyze = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/content/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input }),
      });
      const data = await res.json();
      setResult(data);
      if (Array.isArray(data?.hooks)) {
        setHooks((prev) => [...data.hooks, ...prev]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#05070d] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs text-violet-200">
              <Sparkles className="h-3.5 w-3.5" /> Live Transcript &amp; Hook Analyzer
            </div>
            <h1 className="mt-2 text-2xl font-semibold text-white">Content HQ &amp; Viral Hook Bank</h1>
          </div>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:bg-white/10">
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
        </div>

        <div className="flex gap-2 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste YouTube URL, Shorts link, or creator topic..." className="flex-1 rounded-xl border border-white/10 bg-[#060912] px-4 py-2.5 text-sm text-white" />
          <button type="button" onClick={runAnalyze} disabled={loading} className="inline-flex items-center gap-1.5 rounded-xl bg-violet-500 px-5 py-2.5 text-xs font-semibold text-white hover:bg-violet-400">
            <Search className="h-4 w-4" /> {loading ? 'Analyzing...' : 'Analyze'}
          </button>
        </div>

        {result && (
          <div className="space-y-2 rounded-2xl border border-emerald-400/25 bg-[#090d18]/90 p-5 text-xs">
            <div className="text-sm font-semibold text-white">{result.title} — {result.author}</div>
            <div className="text-emerald-300">Trend: {result.scores?.trend} | Viral: {result.scores?.viralChance} | Cadence: {result.scores?.cadence}</div>
            <p className="text-slate-300">{result.transcriptExcerpt}</p>
          </div>
        )}

        <div className="space-y-3 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
          <div className="flex gap-2">
            <input value={newHook} onChange={(e) => setNewHook(e.target.value)} placeholder="Add custom hook to library..." className="flex-1 rounded-xl border border-white/10 bg-[#060912] px-3.5 py-2 text-sm text-white" />
            <button type="button" onClick={() => { if (newHook.trim()) { setHooks((p) => [newHook.trim(), ...p]); setNewHook(''); } }} className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/20 px-4 py-2 text-xs text-emerald-200">
              <BookmarkPlus className="h-4 w-4" /> Save
            </button>
          </div>
          {hooks.map((h, i) => (
            <div key={`${i}-${h}`} className="rounded-xl border border-white/10 bg-[#060912] p-3 text-xs text-slate-200">{h}</div>
          ))}
        </div>
      </div>
    </main>
  );
}