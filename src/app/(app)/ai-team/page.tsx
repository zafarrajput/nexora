'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Cpu, ArrowLeft, Wand2, Copy, Check } from 'lucide-react';

export default function AiTeamPage() {
  const [name, setName] = useState('youtube-hook-auditor');
  const [trigger, setTrigger] = useState('Daily 09:00 PKT');
  const [instructions, setInstructions] = useState('Audit top 10 videos, extract hooks, and write 3 retention rewrites.');
  const [skillMd, setSkillMd] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const buildSkill = async () => {
    setLoading(true);
    setErrorMsg('');
    setCopied(false);
    try {
      const res = await fetch('/api/skills/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, trigger, instructions }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setErrorMsg(data?.error || `Skill generation failed (HTTP ${res.status}).`);
        return;
      }
      setSkillMd(typeof data?.skillMd === 'string' ? data.skillMd : '');
      if (!data?.skillMd) {
        setErrorMsg('No SKILL.md content returned by /api/skills/manage.');
      }
    } catch {
      setErrorMsg('Network error while contacting /api/skills/manage.');
    } finally {
      setLoading(false);
    }
  };

  const copySkill = async () => {
    if (!skillMd) return;
    try {
      await navigator.clipboard.writeText(skillMd);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setErrorMsg('Clipboard copy failed in this browser.');
    }
  };

  return (
    <main className="min-h-screen bg-[#05070d] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-200">
              <Cpu className="h-3.5 w-3.5" /> Hermes 89-Skill Hub + Live SKILL.md Builder
            </div>
            <h1 className="mt-2 text-2xl font-semibold text-white">AI Creative Team &amp; Skill Generator</h1>
          </div>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:bg-white/10">
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
        </div>

        <div className="space-y-3 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
          <div className="grid gap-3 md:grid-cols-2">
            <input value={name} onChange={(e) => setName(e.target.value)} className="rounded-xl border border-white/10 bg-[#060912] px-3 py-2 text-sm text-white" />
            <input value={trigger} onChange={(e) => setTrigger(e.target.value)} className="rounded-xl border border-white/10 bg-[#060912] px-3 py-2 text-sm text-white" />
          </div>
          <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={3} className="w-full rounded-xl border border-white/10 bg-[#060912] p-3 text-sm text-white" />
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={buildSkill} disabled={loading} className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 disabled:opacity-60">
              <Wand2 className="h-4 w-4" /> {loading ? 'Generating...' : 'Generate SKILL.md'}
            </button>
            {skillMd && (
              <button type="button" onClick={copySkill} className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white hover:bg-white/10">
                {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied' : 'Copy SKILL.md'}
              </button>
            )}
          </div>
          {errorMsg && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 px-4 py-3 text-xs text-rose-200" role="alert">
              {errorMsg}
            </div>
          )}
          {skillMd && <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#060912] p-4 text-xs text-emerald-200">{skillMd}</pre>}
        </div>
      </div>
    </main>
  );
}
