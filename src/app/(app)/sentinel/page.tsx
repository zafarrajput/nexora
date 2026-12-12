'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Lock, ArrowLeft, RefreshCw, CheckCircle2, XCircle } from 'lucide-react';

type SentinelReport = {
  agent: string;
  mode: string;
  healthy: boolean;
  boundaries: {
    locked: boolean;
    owner: string;
    immutableGuarantees: {
      domainLocked: boolean;
      legalPagesLocked: boolean;
      ownerRulesLocked: boolean;
      billingAndAuthLocked: boolean;
    };
  };
  defense: {
    ownerLockedRulesCount: number;
    adaptiveThreatRulesCount: number;
    totalActiveSignatures: number;
    newlyLearnedToday: number;
    xssProbeBlocked: boolean;
    aiInjectionProbeBlocked: boolean;
  };
  routes: Array<{
    path: string;
    ok: boolean;
    status: number;
    latencyMs: number;
    error?: string;
  }>;
  checkedAt: string;
};

export default function SentinelPage() {
  const [report, setReport] = useState<SentinelReport | null>(null);
  const [loading, setLoading] = useState(false);

  const runSentinel = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/sentinel/evolve', { cache: 'no-store' });
      const data = (await res.json()) as SentinelReport;
      setReport(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#05070d] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" /> Autonomous Security Sentinel · Owner-Locked
            </div>
            <h1 className="mt-2 text-2xl font-semibold text-white">NEXORA Sentinel Guardian</h1>
            <p className="mt-1 text-sm text-slate-400">
              24/7 monitoring &amp; adaptive cyber defense. Domain, legal pages, and owner rules are strictly read-only.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={runSentinel}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Auditing & Evolving...' : 'Run Sentinel Cycle'}
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Home
            </Link>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-amber-400/25 bg-[#090d18]/90 p-5 text-xs space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
              <Lock className="h-4 w-4" /> Immutable Owner Locks (Cannot Be Changed by Agent)
            </div>
            <p className="text-slate-300">• Custom Domain &amp; DNS / Cloudflare Routing: Locked</p>
            <p className="text-slate-300">• Legal Pages (/privacy, /terms) &amp; /ads.txt: Locked</p>
            <p className="text-slate-300">• Billing, Auth &amp; Owner Base Security Rules: Locked</p>
          </div>

          <div className="rounded-2xl border border-cyan-400/25 bg-[#090d18]/90 p-5 text-xs space-y-2">
            <div className="text-sm font-semibold text-cyan-200">
              Autonomous Daily Defense Evolution
            </div>
            <p className="text-slate-300">• Learns new XSS, SSRF, SQLi &amp; AI prompt-injection patterns</p>
            <p className="text-slate-300">• Audits all studios &amp; API endpoints continuously</p>
            <p className="text-slate-300">• Triggers instant alert if any route degrades</p>
          </div>
        </div>

        {report && (
          <div className="space-y-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={report.healthy ? 'font-semibold text-emerald-300' : 'font-semibold text-rose-300'}>
                {report.healthy ? 'SENTINEL ACTIVE — ALL LOCKS INTACT & ROUTES HEALTHY' : 'ALERT — CHECK REPORT'}
              </span>
              <span className="text-slate-400">
                Active Signatures: {report.defense.totalActiveSignatures} (Owner: {report.defense.ownerLockedRulesCount} + Adaptive: {report.defense.adaptiveThreatRulesCount}) · {report.checkedAt}
              </span>
            </div>

            <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#060912]">
              {report.routes.map((r) => (
                <div key={r.path} className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-2 font-medium text-white">
                    {r.ok ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <XCircle className="h-4 w-4 text-rose-400" />}
                    {r.path}
                  </div>
                  <div className="text-slate-300">HTTP {r.status} · {r.latencyMs}ms</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}