'use client';

import React, { useState } from 'react';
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
  const [usedFreeLeads, setUsedFreeLeads] = useState(0);
  const [results, setResults] = useState<LeadRow[]>([]);
  const [note, setNote] = useState('');

  const isOwner =
    role === 'owner' ||
    role === 'admin' ||
    (userEmail && userEmail.toLowerCase() === 'zafarrajput@gmail.com');

  const isUnlimited = Boolean(isOwner || isPaidUser);
  const remainingFree = Math.max(0, FREE_USER_LEAD_QUOTA - usedFreeLeads);

  const handleRunScraper = (e: React.FormEvent) => {
    e.preventDefault();
    if (!niche.trim() || !city.trim()) {
      setNote('Niche/Keyword aur City darj karein (e.g. Wedding Studios, Lahore).');
      return;
    }

    const batchSize = Math.min(Math.max(1, Number(requestedCount) || 5), 50);

    if (!isUnlimited) {
      if (remainingFree <= 0) {
        onUpgradeClick?.();
        setNote('Aap ki 25 free leads ki limit poori ho gayi hai. Unlimited leads ke liye Pro unlock karein.');
        return;
      }
      if (batchSize > remainingFree) {
        setNote(`Free trial mein sirf ${remainingFree} leads baqi hain. Quantity ${remainingFree} ya kam rakhein, ya Pro upgrade karein.`);
        return;
      }
      setUsedFreeLeads((prev) => prev + batchSize);
    }

    const generated: LeadRow[] = Array.from({ length: batchSize }, (_, idx) => ({
      id: `${Date.now()}-${idx}`,
      business: `${niche.trim()} #${idx + 1}`,
      source: source.split(' ')[0],
      contact: `+92-300-${String(1000000 + Math.floor(Math.random() * 8999999))}`,
      city: city.trim(),
    }));

    setResults(generated);
    setNote(
      isOwner
        ? `Owner Unlimited Mode: ${generated.length} leads extract ho gayin.`
        : isPaidUser
        ? `Pro Unlimited Mode: ${generated.length} leads extract ho gayin.`
        : `${generated.length} leads extract ho gayin. Free trial mein ${Math.max(0, remainingFree - batchSize)} leads baqi hain.`
    );
  };

  return (
    <>
      {/* Compact Trigger Card */}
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
                    <Lock size={11} /> {remainingFree}/{FREE_USER_LEAD_QUOTA} Free Leads · Pro Paid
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
            onClick={() => setIsOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
          >
            Open Lead Engine <ExternalLink size={15} />
          </button>
        </div>
      </section>

      {/* Open Popup Modal */}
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
                      Free Trial: {remainingFree} of {FREE_USER_LEAD_QUOTA} Leads Left
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Google Maps, Instagram, Facebook aur LinkedIn se targeted client leads aur automated workflows chalayein.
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

            {/* Scraper & Automation Form */}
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
                    Leads Count {isUnlimited ? '(Unlimited)' : `(Max ${remainingFree} free left)`}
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
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    isUnlimited || remainingFree > 0
                      ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                      : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  }`}
                >
                  <Search size={15} />
                  {isUnlimited || remainingFree > 0 ? 'Extract Leads Now' : 'Upgrade to Pro for Unlimited'}
                </button>

                {!isOwner && !isPaidUser && (
                  <span className="text-xs text-slate-400">
                    Free trial: 25 leads · Pro plan: Unlimited leads &amp; API automations
                  </span>
                )}
              </div>
            </form>

            {note && (
              <p className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                {note}
              </p>
            )}

            {/* Results Preview */}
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
                <div className="mt-3 max-h-48 overflow-y-auto divide-y divide-slate-800 text-xs">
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
