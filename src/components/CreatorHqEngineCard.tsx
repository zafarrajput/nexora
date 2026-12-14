'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Newspaper,
  Sparkles,
  Lock,
  Crown,
  X,
  ExternalLink,
  Flame,
  ShieldAlert,
} from 'lucide-react';

interface CreatorHqEngineCardProps {
  role?: string | null;
  userEmail?: string | null;
  isPaidUser?: boolean;
  onUpgradeClick?: () => void;
}

interface ContentPack {
  reel: string;
  youtubeLong: string;
  carousel: string;
  articleAndPost: string;
}

const FREE_RUN_LIMIT = 5;

function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return '';
  const key = 'nexora_device_fp_v1';
  let existing = window.localStorage.getItem(key);
  if (!existing) {    const raw = [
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

export default function CreatorHqEngineCard({
  role,
  userEmail,
  isPaidUser = false,
  onUpgradeClick,
}: CreatorHqEngineCardProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('Pakistan, India & Global Creators');
  const [slot, setSlot] = useState('09:00 AM Daily Brief');
  const [remainingFree, setRemainingFree] = useState<number>(FREE_RUN_LIMIT);
  const [loading, setLoading] = useState(false);
  const [viralScore, setViralScore] = useState<number | null>(null);
  const [sources, setSources] = useState<string[]>([]);
  const [pack, setPack] = useState<ContentPack | null>(null);
  const [note, setNote] = useState('');

  const isOwner =
    role === 'owner' ||
    role === 'admin' ||
    (userEmail && userEmail.toLowerCase() === 'zafarrajput@gmail.com');
  const isUnlimited = Boolean(isOwner || isPaidUser);

  useEffect(() => {
    if (!isOpen || isUnlimited) return;
    fetch('/api/creator-hq/run', {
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
    if (!topic.trim()) {
      setNote('Pehle topic ya competitor trend likhein.');
      return;
    }
    setLoading(true);
    setNote('');
    try {
      const res = await fetch('/api/creator-hq/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.trim(),
          audience: audience.trim(),
          slot,
          userEmail: isOwner ? 'zafarrajput@gmail.com' : userEmail || '',
          deviceId: getOrCreateDeviceId(),
          isPaidUser,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        if (typeof data?.remainingFree === 'number') setRemainingFree(data.remainingFree);
        if (data?.code === 'IP_FREE_LIMIT_REACHED') { if (onUpgradeClick) { onUpgradeClick(); } else if (typeof window !== 'undefined') { window.location.href = '/pricing'; } }
        setNote(data?.error || 'Free limit poori ho gayi hai. Pro unlock karein.');
        return;
      }
      if (typeof data?.remainingFree === 'number') setRemainingFree(data.remainingFree);
      setViralScore(data.viralScore ?? null);
      setSources(data.sources || []);
      setPack(data.pack || null);
      setNote(
        isUnlimited
          ? `Daily Creator HQ pack ready (${slot}, $0 external API cost).`
          : `Pack ready. Is IP par ${data.remainingFree} free runs baqi hain.`
      );
    } catch {
      setNote('Network error — dobara try karein.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="nexora-card-still rounded-2xl border border-slate-800 bg-[#101422] p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
              <Newspaper size={21} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold tracking-tight">
                  Daily Competitor &amp; Creator HQ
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
                Competitor hook bank, viral score, Reels + Long video + carousel + X brief ($0 API bill).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => { if (remainingFree <= 0 && typeof window !== 'undefined') { window.location.href = '/pricing'; return; } router.push('/content-hq'); }}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500"
          >
            Open Creator HQ <ExternalLink size={15} />
          </button>
        </div>
      </section>

      {isOpen && (
        <div
          className="nexora-card-still fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="nexora-card-still max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0d111d] p-6 text-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-bold">Daily Competitor &amp; Creator HQ</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Zero external API bill — IP/Device par 1 baar 5 free runs, us ke baad Pro Plan.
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
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Topic / Competitor trend (e.g. AI Video Editing Hooks)"
                className="w-full rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none"
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  placeholder="Audience"
                  className="rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none"
                />
                <select
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none"
                >
                  <option value="09:00 AM Daily Brief">09:00 AM Daily Brief</option>
                  <option value="19:00 PKT Shorts Slot">19:00 PKT Shorts Slot</option>
                  <option value="20:30 PKT Primetime Slot">20:30 PKT Primetime Slot</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                {!isUnlimited && (
                  <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                    <ShieldAlert size={13} /> IP Trial Left: {remainingFree}/{FREE_RUN_LIMIT}
                  </span>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="nexora-item-motion inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500"
                >
                  <Flame size={15} />
                  {loading ? 'Building Brief...' : 'Generate Daily Pack'}
                </button>
              </div>
            </form>

            {note && (
              <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                {note}
              </p>
            )}

            {pack && (
              <div className="mt-4 space-y-2 rounded-xl border border-slate-800 bg-[#121726] p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-emerald-300">
                    Viral Score: {viralScore ?? 88}/100
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Sources: {sources.join(' · ')}
                  </span>
                </div>
                <p className="rounded-lg bg-[#0b0e18] p-2.5 text-slate-200">{pack.reel}</p>
                <p className="rounded-lg bg-[#0b0e18] p-2.5 text-slate-200">{pack.youtubeLong}</p>
                <p className="rounded-lg bg-[#0b0e18] p-2.5 text-slate-200">{pack.carousel}</p>
                <p className="rounded-lg bg-[#0b0e18] p-2.5 text-slate-200">{pack.articleAndPost}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}







