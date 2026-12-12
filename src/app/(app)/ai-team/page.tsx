'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Cpu, ArrowLeft, Shield } from 'lucide-react';

const SKILLS = [
  { name: 'Creative & Hooks', count: 18, desc: 'Scripts, curiosity hooks, carousels, and ad angles.' },
  { name: 'Video & Post-Suite', count: 16, desc: 'Pacing cuts, LUT presets, captions, and clip markers.' },
  { name: 'Scraping & Leads', count: 15, desc: 'Maps, directories, social enrichment, and CSV exports.' },
  { name: 'Browser & QA', count: 14, desc: 'Form checks, UI audits, and scheduled monitoring.' },
  { name: 'DevOps & Fallback', count: 14, desc: 'Model routing, Docker sandbox rules, and health checks.' },
  { name: 'Comms & Bridge', count: 12, desc: 'WhatsApp & Telegram handoffs, summaries, and briefs.' },
];

const ROLES = [
  'Instagram Lead Agent',
  'YouTube Strategist Agent',
  'Thumbnail Designer Agent',
  'Video Editor Agent',
  'Trend Scout Agent',
];

export default function AiTeamPage() {
  const [fallbackMode, setFallbackMode] = useState('Auto-Fallback (Primary -> Fast -> Local)');

  return (
    <main className="min-h-screen bg-[#05070d] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-200">
              <Cpu className="h-3.5 w-3.5" />
              89 Built-In Skills &amp; AI Creative Team
            </div>
            <h1 className="mt-2 text-2xl font-semibold text-white">Hermes Skill Catalog, Fallback Routing &amp; Team Roles</h1>
            <p className="mt-1 text-sm text-slate-400">Universal multi-agent workspace with sandboxed execution rules and WhatsApp/Telegram gateway controls.</p>
          </div>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:bg-white/10">
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#090d18]/90 p-4">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-emerald-300">
            <Shield className="h-4 w-4" /> Total Indexed Skills: 89 · Safe Mode Ready
          </span>
          <select value={fallbackMode} onChange={(e) => setFallbackMode(e.target.value)} className="rounded-xl border border-white/10 bg-[#060912] px-3 py-2 text-xs text-white">
            <option>Auto-Fallback (Primary -&gt; Fast -&gt; Local)</option>
            <option>Strict Primary Model Only</option>
            <option>Low-Cost High-Volume Routing</option>
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SKILLS.map((s) => (
            <div key={s.name} className="rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">{s.name}</h2>
                <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-2.5 py-0.5 font-mono text-xs text-violet-200">{s.count}</span>
              </div>
              <p className="mt-2 text-xs text-slate-400">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
          <h2 className="text-sm font-semibold text-white">Active AI Creative Team Roster</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {ROLES.map((r) => (
              <span key={r} className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200">{r}</span>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}