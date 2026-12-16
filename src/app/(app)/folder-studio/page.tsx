'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FolderCog, Upload, CheckCircle2, ArrowLeft, Sparkles, Film, MessageSquare } from 'lucide-react';

type QueuedFile = {
  name: string;
  sizeKb: number;
  workflow: string;
};

export default function FolderStudioPage() {
  const [workflow, setWorkflow] = useState('Folder Mixing + LUTs');
  const [notes, setNotes] = useState('');
  const [files, setFiles] = useState<QueuedFile[]>([]);
  const [status, setStatus] = useState('Ready for local folder selection');

  const exportManifest = async () => { const payload = JSON.stringify({ workflow, notes, status, exportedAt: new Date().toISOString(), files }, null, 2); try { await navigator.clipboard.writeText(payload); } catch { setStatus('Manifest downloaded (clipboard blocked).'); } const blob = new Blob([payload], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'nexora-folder-manifest.json'; a.click(); URL.revokeObjectURL(url); setStatus('Manifest copied & downloaded (JSON).'); };

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    const mapped = list.slice(0, 25).map((f) => ({
      name: f.name,
      sizeKb: Math.max(1, Math.round(f.size / 1024)),
      workflow,
    }));
    setFiles(mapped);
    setStatus(mapped.length ? `${mapped.length} files queued in browser session.` : 'No files selected.');
  };

  return (
    <main className="min-h-screen bg-[#05070d] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-xs text-violet-200">
              <FolderCog className="h-3.5 w-3.5" />
              PC Folder Studio
            </div>
            <h1 className="mt-2 text-2xl font-semibold text-white">Local Folder &amp; Media Workflow Queue</h1>
<p className="mt-1 text-xs text-amber-300">Render worker offline: browser-local tools active.</p>
            <p className="mt-1 text-sm text-slate-400">
              Stage raw clips, photo edits, LUT presets, and WhatsApp approval notes for any creator workspace.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to NEXORA
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            { label: 'Folder Mixing + LUTs', icon: Film, desc: 'Group raw takes, audio passes, and color presets.' },
            { label: 'Photo & Thumbnail Batch', icon: Sparkles, desc: 'Queue cover assets and caption variants.' },
            { label: 'WhatsApp Approval Packet', icon: MessageSquare, desc: 'Bundle review notes for remote sign-off.' },
          ].map((preset) => {
            const Icon = preset.icon;
            const active = workflow === preset.label;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => setWorkflow(preset.label)}
                className={`rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-violet-400/50 bg-violet-500/15'
                    : 'border-white/10 bg-[#0b101d]/80 hover:border-white/25'
                }`}
              >
                <Icon className="h-4 w-4 text-violet-300" />
                <div className="mt-3 text-sm font-semibold text-white">{preset.label}</div>
                <p className="mt-1 text-xs text-slate-400">{preset.desc}</p>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#090d18]/90 p-5 space-y-4">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-violet-400/35 bg-white/[0.02] p-8 text-center hover:bg-white/[0.04]">
            <Upload className="h-6 w-6 text-violet-300" />
            <span className="mt-2 text-sm font-medium text-white">Select local files or folder contents</span>
            <span className="mt-1 text-xs text-slate-400">Runs locally in your browser; no automatic upload.</span>
            <input
              type="file"
              multiple
              // @ts-expect-error webkitdirectory is supported in Chromium/Edge
              webkitdirectory=""
              onChange={handleFiles}
              className="hidden"
            />
          </label>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Add pacing rules, export targets, or WhatsApp approval instructions..."
            className="w-full rounded-xl border border-white/10 bg-[#060912] p-3 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/50 focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              {status}
            </span>
            <div className="flex gap-2">
              <button type="button" onClick={exportManifest} className="rounded-lg border border-violet-400/35 bg-violet-500/15 px-3 py-1.5 text-violet-200 hover:bg-violet-500/25">Export Manifest</button>
              <Link href="/studio" className="rounded-lg border border-white/15 px-3 py-1.5 hover:bg-white/10">
                Open Post-Suite
              </Link>
              <Link href="/whatsapp-bridge" className="rounded-lg bg-emerald-500/20 px-3 py-1.5 text-emerald-200 hover:bg-emerald-500/30">
                Send via WhatsApp Bridge
              </Link>
            </div>
          </div>

          {files.length > 0 && (
            <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#060912]">
              {files.map((f) => (
                <div key={f.name} className="flex items-center justify-between px-4 py-2.5 text-xs">
                  <span className="truncate text-white">{f.name}</span>
                  <span className="ml-4 shrink-0 text-slate-400">{f.workflow} · {f.sizeKb} KB</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
