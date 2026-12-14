'use client';

import React, { useEffect, useState } from 'react';
import {
  Database,
  Sparkles,
  Lock,
  Crown,
  X,
  ExternalLink,
  Search,
  Download,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';

interface LeadAutomationStudioCardProps {
  role?: string | null;
  userEmail?: string | null;
  isPaidUser?: boolean;
  onUpgradeClick?: () => void;
}

interface LeadRow {
  id: string;
  business: string;
  source: string;
  contact: string;
  city: string;
}

const FREE_USER_LEAD_QUOTA = 25;

const SOURCES = [
  'Google Maps (Local Businesses)',
  'Instagram (Intent Comments & Bios)',
  'Facebook (Groups & Property Leads)',
  'LinkedIn (Decision Makers)',
];

function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return '';
  const key = 'nexora_device_fp_v1';
  let existing = window.localStorage.getItem(key);
  if (!existing) {
    const raw = [
      navigator.userAgent,
      navigator.language,
      screen.width,
      screen.height,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
      crypto.randomUUID(),
    ].join('|');
    existing = btoa(unescape(encodeURIComponent(raw))).slice(0, 96);
    window.localStorage.setItem(key, existing);
  }
  return existing;
}

export default function LeadAutomationStudioCard({
  role,
  userEmail,
  isPaidUser = false,
  onUpgradeClick,
}: LeadAutomationStudioCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [source, setSource] = useState(SOURCES[0]);
  const [niche, setNiche] = useState('');
  const [city, setCity] = useState('');
  const [requestedCount, setRequestedCount] = useState(10);
  const [remainingFree, setRemainingFree] = useState<number>(FREE_USER_LEAD_QUOTA);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<LeadRow[]>([]);
  const [note, setNote] = useState('');

  const isOwner =
    role === 'owner' ||
    role === 'admin' ||
    (userEmail && userEmail.toLowerCase() === 'zafarrajput@gmail.com');

  const isUnlimited = Boolean(isOwner || isPaidUser);

  // Sync server-side IP + Device remaining quota when modal opens
  useEffect(() => {
    if (!isOpen || isUnlimited) return;
    const deviceId = getOrCreateDeviceId();
    fetch('/api/leads/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        checkOnly: true,
        userEmail: userEmail || '',
        deviceId,
        isPaidUser,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (typeof data?.remainingFree === 'number') {
          setRemainingFree(data.remainingFree);
        }
      })
      .catch(() => {});
  }, [isOpen, isUnlimited, userEmail, isPaidUser]);

  const handleRunScraper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!niche.trim() || !city.trim()) {
      setNote('Niche/Keyword aur City darj karein (e.g. Wedding Studios, Lahore).');
      return;
    }

    setLoading(true);
    setNote('');
    try {
      const deviceId = getOrCreateDeviceId();
      const res = await fetch('/api/leads/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source,
          niche: niche.trim(),
          city: city.trim(),
          count: Number(requestedCount) || 5,
          userEmail: isOwner ? 'zafarrajput@gmail.com' : userEmail || '',
          deviceId,
          isPaidUser,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data?.ok) {
        if (typeof data?.remainingFree === 'number') {
          setRemainingFree(data.remainingFree);
        }
        if (data?.code === 'IP_FREE_LIMIT_REACHED') { if (typeof window !== 'undefined') { window.location.href = '/pricing?from=leads'; return; } onUpgradeClick?.(); }
        setNote(data?.error || 'Free limit poori ho gayi hai. Pro unlock karein.');
        return;
      }

      if (typeof data?.remainingFree === 'number') {
        setRemainingFree(data.remainingFree);
      }
      setResults(data.leads || []);
      setNote(
        isOwner
          ? `Owner Unlimited Mode: ${data.leads?.length || 0} leads extract ho gayin.`
          : isPaidUser
          ? `Pro Unlimited Mode: ${data.leads?.length || 0} leads extract ho gayin.`
          : `${data.leads?.length || 0} leads extract ho gayin. Is IP par ${data.remainingFree} free leads baqi hain.`
      );
    } catch {
      setNote('Network error — dobara try karein.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="rounded-2xl border border-slate-800 bg-[#101422] p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Database size={21} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold tracking-tight">
                  Lead &amp; Automation Engine
                </h3>
                {isOwner ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    <Sparkles size={11} /> Owner Unlimited Free
                  </span>
                ) : isPaidUser ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
                    <Crown size={11} /> Pro Unlimited
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                    <Lock size={11} /> Daily Free Trial (25 Leads) · Upgrade After Limit
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                Extract verified leads &amp; run automations from Google Maps, Instagram, Facebook &amp; LinkedIn.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => { if (typeof remainingFree === 'number' && remainingFree <= 0 && typeof window !== 'undefined') { window.location.href = '/pricing?from=leads'; return; } setIsOpen(true); }}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
          >
            Open Lead Engine <ExternalLink size={15} />
          </button>
        </div>
      </section>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lead-engine-title"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0d111d] p-6 text-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Database className="text-emerald-400" size={20} />
                  <h2 id="lead-engine-title" className="text-lg font-bold">
                    Lead &amp; Automation Engine
                  </h2>
                  {isOwner ? (
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      Owner Unlimited Free
                    </span>
                  ) : !isPaidUser ? (
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                      IP Trial: {remainingFree}/{FREE_USER_LEAD_QUOTA} Leads Left
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Har IP aur Device par sirf 1 baar 25 free leads milengi — multiple accounts se repeat free access blocked hai.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close popup"
                className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleRunScraper}
              className="mt-5 rounded-xl border border-slate-800 bg-[#121726] p-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                    Platform / Automation Source
                  </label>
                  <select
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
                  >
                    {SOURCES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                    Target Niche / Keyword
                  </label>
                  <input
                    type="text"
                    value={niche}
                    onChange={(e) => setNiche(e.target.value)}
                    placeholder="e.g. YouTubers, Real Estate, Wedding Studios"
                    className="w-full rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                    Target City / Country
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Lahore, Dubai, London"
                    className="w-full rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                    Leads Count {isUnlimited ? '(Unlimited)' : `(Max ${remainingFree} left on this IP)`}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={isUnlimited ? 500 : Math.max(1, remainingFree)}
                    value={requestedCount}
                    onChange={(e) => setRequestedCount(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    isUnlimited || remainingFree > 0
                      ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                      : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  }`}
                >
                  <Search size={15} />
                  {loading
                    ? 'Checking IP & Extracting...'
                    : isUnlimited || remainingFree > 0
                    ? 'Extract Leads Now'
                    : 'Upgrade to Pro for Unlimited'}
                </button>

                {!isOwner && !isPaidUser && (
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <ShieldAlert size={13} className="text-amber-400" />
                    1 Free Trial per IP/Device · Multi-account bypass blocked
                  </span>
                )}
              </div>
            </form>

            {note && (
              <p className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                {note}
              </p>
            )}

            {results.length > 0 && (
              <div className="mt-4 rounded-xl border border-slate-800 bg-[#121726] p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                    <CheckCircle2 size={14} /> {results.length} Extracted Leads Ready
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <Download size={13} /> CSV / API Ready
                  </span>
                </div>
                <div className="mt-3 max-h-48 divide-y divide-slate-800 overflow-y-auto text-xs">
                  {results.map((row) => (
                    <div key={row.id} className="flex items-center justify-between py-2">
                      <div>
                        <p className="font-semibold text-white">{row.business}</p>
                        <p className="text-[11px] text-slate-400">
                          {row.source} · {row.city}
                        </p>
                      </div>
                      <span className="font-mono text-emerald-300">{row.contact}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
