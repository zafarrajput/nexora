'use client';

import React, { useEffect, useState } from 'react';
import {
  Send,
  Sparkles,
  Lock,
  Crown,
  X,
  ExternalLink,
  Radar,
  ShieldAlert,
} from 'lucide-react';

interface SellbirdAutopilotCardProps {
  role?: string | null;
  userEmail?: string | null;
  isPaidUser?: boolean;
  onUpgradeClick?: () => void;
}

interface ProspectItem {
  company: string;
  signal: string;
  draft: string;
  replyStatus: string;
}

interface FunnelStats {
  found: number;
  fit: number;
  emailed: number;
  replied: number;
  meetings: number;
}

const FREE_RUN_LIMIT = 10;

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

export default function SellbirdAutopilotCard({
  role,
  userEmail,
  isPaidUser = false,
  onUpgradeClick,
}: SellbirdAutopilotCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [offer, setOffer] = useState('');
  const [idealCustomer, setIdealCustomer] = useState('');
  const [intervalMinutes, setIntervalMinutes] = useState(15);
  const [remainingFree, setRemainingFree] = useState<number>(FREE_RUN_LIMIT);
  const [loading, setLoading] = useState(false);
  const [funnel, setFunnel] = useState<FunnelStats | null>(null);
  const [prospects, setProspects] = useState<ProspectItem[]>([]);
  const [note, setNote] = useState('');

  const isOwner =
    role === 'owner' ||
    role === 'admin' ||
    (userEmail && userEmail.toLowerCase() === 'zafarrajput@gmail.com');
  const isUnlimited = Boolean(isOwner || isPaidUser);

  useEffect(() => {
    if (!isOpen || isUnlimited) return;
    fetch('/api/sellbird/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        checkOnly: true,
        userEmail: userEmail || '',
        deviceId: getOrCreateDeviceId(),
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

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offer.trim() || !idealCustomer.trim()) {
      setNote('Offer aur Ideal Customer dono darj karein.');
      return;
    }
    setLoading(true);
    setNote('');
    try {
      const res = await fetch('/api/sellbird/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          offer: offer.trim(),
          idealCustomer: idealCustomer.trim(),
          intervalMinutes,
          userEmail: isOwner ? 'zafarrajput@gmail.com' : userEmail || '',
          deviceId: getOrCreateDeviceId(),
          isPaidUser,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        if (typeof data?.remainingFree === 'number') setRemainingFree(data.remainingFree);
        if (data?.code === 'IP_FREE_LIMIT_REACHED') { if (typeof window !== 'undefined') { window.location.href = '/pricing?from=sellbird'; return; } onUpgradeClick?.(); }
        setNote(data?.error || 'Free limit poori ho gayi hai. Pro unlock karein.');
        return;
      }
      if (typeof data?.remainingFree === 'number') setRemainingFree(data.remainingFree);
      setFunnel(data.funnel || null);
      setProspects(data.prospects || []);
      setNote(
        isUnlimited
          ? `Autopilot active (${intervalMinutes}m loop, $0 external API bill).`
          : `Autopilot draft ready. Is IP par ${data.remainingFree} free runs baqi hain.`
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
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <Send size={21} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold tracking-tight">
                  Sellbird 24/7 Outreach Autopilot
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
                    <Lock size={11} /> Daily Free Trial ({FREE_RUN_LIMIT} Runs) · Upgrade After Limit
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                Find buyer businesses, draft personalized outreach, triage replies &amp; track meetings ($0 API bill).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => { if (typeof remainingFree === 'number' && remainingFree <= 0 && typeof window !== 'undefined') { window.location.href = '/pricing?from=sellbird'; return; } setIsOpen(true); }}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
          >
            Open Sellbird <ExternalLink size={15} />
          </button>
        </div>
      </section>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0d111d] p-6 text-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-bold">Sellbird 24/7 Outreach Autopilot</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Zero external API bill — IP/Device par 1 baar 10 free runs, us ke baad Pro Plan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close popup"
                className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleRun}
              className="mt-4 space-y-3 rounded-xl border border-slate-800 bg-[#121726] p-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={offer}
                  onChange={(e) => setOffer(e.target.value)}
                  placeholder="What do you sell? (e.g. Video Editing & Reels)"
                  className="rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none"
                />
                <input
                  type="text"
                  value={idealCustomer}
                  onChange={(e) => setIdealCustomer(e.target.value)}
                  placeholder="Ideal customer (e.g. Dental clinics, Creators)"
                  className="rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <Radar size={14} className="text-amber-400" />
                  <select
                    value={intervalMinutes}
                    onChange={(e) => setIntervalMinutes(Number(e.target.value))}
                    className="rounded-lg border border-slate-700 bg-[#0b0e18] px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value={15}>Check every 15 min</option>
                    <option value={30}>Check every 30 min</option>
                    <option value={60}>Check every 60 min</option>
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  {!isUnlimited && (
                    <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                      <ShieldAlert size={13} /> IP Trial Left: {remainingFree}/{FREE_RUN_LIMIT}
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400"
                  >
                    <Send size={15} />
                    {loading ? 'Scanning...' : 'Run Autopilot'}
                  </button>
                </div>
              </div>
            </form>

            {note && (
              <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                {note}
              </p>
            )}

            {funnel && (
              <div className="mt-4 grid grid-cols-5 gap-2 rounded-xl border border-slate-800 bg-[#121726] p-3 text-center text-xs">
                <div><p className="font-bold text-white">{funnel.found}</p><p className="text-slate-400">Found</p></div>
                <div><p className="font-bold text-white">{funnel.fit}</p><p className="text-slate-400">Fit</p></div>
                <div><p className="font-bold text-white">{funnel.emailed}</p><p className="text-slate-400">Emailed</p></div>
                <div><p className="font-bold text-white">{funnel.replied}</p><p className="text-slate-400">Replied</p></div>
                <div><p className="font-bold text-emerald-300">{funnel.meetings}</p><p className="text-slate-400">Booked</p></div>
              </div>
            )}

            {prospects.length > 0 && (
              <div className="mt-3 space-y-2 text-xs">
                {prospects.map((p, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-800 bg-[#121726] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-white">{p.company}</p>
                      <span className="text-[11px] text-emerald-300">{p.replyStatus}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-400">{p.signal}</p>
                    <p className="mt-1.5 rounded-lg bg-[#0b0e18] p-2 font-mono text-[11px] text-slate-200">
                      {p.draft}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
