'use client';

import React, { useEffect, useState } from 'react';
import {
  FolderKanban,
  Sparkles,
  Lock,
  Crown,
  X,
  ExternalLink,
  Wand2,
  ShieldAlert,
} from 'lucide-react';

interface ClaudePlaybookHubCardProps {
  role?: string | null;
  userEmail?: string | null;
  isPaidUser?: boolean;
  onUpgradeClick?: () => void;
}

const FREE_RUN_LIMIT = 3;

const METHODS = [
  'AI Video Editing Pipeline',
  'Meta Ads & UGC Creative Pack',
  'Digital Products & POD Kit',
  'YouTube Thumbnail System',
  'Maps No-Website Outreach',
  'Viral Clipping Engine',
  'Faceless Explainer Studio',
  'E-Commerce Launch Blueprint',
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

export default function ClaudePlaybookHubCard({
  role,
  userEmail,
  isPaidUser = false,
  onUpgradeClick,
}: ClaudePlaybookHubCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [method, setMethod] = useState(METHODS[0]);
  const [brief, setBrief] = useState('');
  const [remainingFree, setRemainingFree] = useState<number>(FREE_RUN_LIMIT);
  const [loading, setLoading] = useState(false);
  const [folders, setFolders] = useState<string[]>([]);
  const [checklist, setChecklist] = useState<string[]>([]);
  const [note, setNote] = useState('');

  const ownerEmails = new Set([
    'zafarrajput@gmail.com',
    'zafarrajput989870@gmail.com',
    'usamaali567654567@gmail.com',
    'team.geniusworkagency@gmail.com',
  ]);
  const isOwner =
    role === 'owner' ||
    role === 'admin' ||
    Boolean(userEmail && ownerEmails.has(userEmail.toLowerCase()));
  const isUnlimited = Boolean(isOwner || isPaidUser);

  useEffect(() => {
    if (!isOpen || isUnlimited) return;
    fetch('/api/playbook/run', {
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

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brief.trim()) {
      setNote('پہلے اپنا ہدف یا کلائنٹ کا بریف لکھیں۔');
      return;
    }
    setLoading(true);
    setNote('');
    try {
      const res = await fetch('/api/playbook/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method,
          brief: brief.trim(),
          userEmail: userEmail || (isOwner ? 'zafarrajput989870@gmail.com' : ''),
          deviceId: getOrCreateDeviceId(),
          isPaidUser,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        if (typeof data?.remainingFree === 'number') setRemainingFree(data.remainingFree);
        if (data?.code === 'IP_FREE_LIMIT_REACHED') {
          if (onUpgradeClick) {
            onUpgradeClick();
            return;
          }
          if (typeof window !== 'undefined') {
            window.location.href = '/pricing?from=playbook';
            return;
          }
        }
        setNote(data?.error || 'فری حد مکمل ہو گئی ہے۔ Pro پلان unlock کریں۔');
        return;
      }
      if (typeof data?.remainingFree === 'number') setRemainingFree(data.remainingFree);
      setFolders(data.folders || []);
      setChecklist(data.checklist || []);
      setNote(
        isUnlimited
          ? 'بلیو پرنٹ تیار ہے ($0 بیرونی API لاگت)۔'
          : `بلیو پرنٹ تیار ہے۔ اس IP پر ${data.remainingFree} فری رنز باقی ہیں۔`
      );
    } catch {
      setNote('نیٹ ورک مسئلہ — دوبارہ کوشش کریں۔');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="nexora-card-still rounded-2xl border border-slate-800 bg-[#101422] p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
              <FolderKanban size={21} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold tracking-tight">
                  8-Track AI Workflow Playbook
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
                Editing folders, UGC ads, thumbnails, clipping, digital products &amp; outreach blueprints ($0 API cost).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => { if (typeof remainingFree === 'number' && remainingFree <= 0 && typeof window !== 'undefined') { window.location.href = '/pricing?from=playbook'; return; } setIsOpen(true); }}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
          >
            Open Playbook <ExternalLink size={15} />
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
                <h2 className="text-lg font-bold">8-Track AI Workflow Playbook</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Zero external API bill — روزانہ 3 فری رنز (IP/Device)، اس کے بعد Pro پلان — Owner و Paid یوزرز کے لیے لامحدود۔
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

            <form onSubmit={handleGenerate} className="mt-4 space-y-3 rounded-xl border border-slate-800 bg-[#121726] p-4">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none"
              >
                {METHODS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <input
                type="text"
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder="مثال: 10 منٹ کی یوٹیوب ویڈیو + تھمب نیل ورک فلو"
                className="w-full rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="nexora-item-motion inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
                >
                  <Wand2 size={15} />
                  {loading ? 'Generating...' : 'Generate Blueprint'}
                </button>
                {!isUnlimited && (
                  <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                    <ShieldAlert size={13} /> IP Trial Left: {remainingFree}/{FREE_RUN_LIMIT}
                  </span>
                )}
              </div>
            </form>

            {note && (
              <p className="mt-3 rounded-xl border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs text-violet-200">
                {note}
              </p>
            )}

            {(folders.length > 0 || checklist.length > 0) && (
              <div className="mt-4 space-y-3 rounded-xl border border-slate-800 bg-[#121726] p-4 text-xs">
                {folders.length > 0 && (
                  <p className="font-mono text-violet-300">Folders: {folders.join(' · ')}</p>
                )}
                <ul className="space-y-1.5 text-slate-300">
                  {checklist.map((item, idx) => (
                    <li key={idx} className="rounded-lg bg-[#0b0e18] px-3 py-2">{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}







