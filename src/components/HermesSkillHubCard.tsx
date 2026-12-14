'use client';

import React, { useEffect, useState } from 'react';
import {
  Cpu,
  Sparkles,
  Lock,
  Crown,
  X,
  ExternalLink,
  Play,
  ShieldCheck,
  ShieldAlert,
  Layers,
} from 'lucide-react';

interface HermesSkillHubCardProps {
  role?: string | null;
  userEmail?: string | null;
  isPaidUser?: boolean;
  onUpgradeClick?: () => void;
}

const FREE_RUN_LIMIT = 5;

const VERIFIED_SKILLS = [
  'Social Media & Content Manager (89 Built-in Pack)',
  'Competitor Channel & Trend Watchdog',
  'Browser & Web Research Automation',
  'Thumbnail & Visual Packaging Director',
  'Full-Stack App & Dashboard Builder',
  'Client Outreach & Marketing Strategist',
];

const GATEWAYS = ['Web Dashboard', 'WhatsApp Bridge', 'Telegram Bot'];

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

export default function HermesSkillHubCard({
  role,
  userEmail,
  isPaidUser = false,
  onUpgradeClick,
}: HermesSkillHubCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [skill, setSkill] = useState(VERIFIED_SKILLS[0]);
  const [gateway, setGateway] = useState(GATEWAYS[0]);
  const [prompt, setPrompt] = useState('');
  const [remainingFree, setRemainingFree] = useState<number>(FREE_RUN_LIMIT);
  const [loading, setLoading] = useState(false);
  const [outputSteps, setOutputSteps] = useState<string[]>([]);
  const [note, setNote] = useState('');

  const isOwner =
    role === 'owner' ||
    role === 'admin' ||
    (userEmail && userEmail.toLowerCase() === 'zafarrajput@gmail.com');

  const isUnlimited = Boolean(isOwner || isPaidUser);

  useEffect(() => {
    if (!isOpen || isUnlimited) return;
    const deviceId = getOrCreateDeviceId();
    fetch('/api/hermes/run', {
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

  const handleRunSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setNote('Pehle task ya command likhein (e.g. Competitor ka latest viral hook analyze karein).');
      return;
    }

    setLoading(true);
    setNote('');
    try {
      const deviceId = getOrCreateDeviceId();
      const res = await fetch('/api/hermes/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skill,
          gateway,
          prompt: prompt.trim(),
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
        if (data?.code === 'IP_FREE_LIMIT_REACHED') { if (typeof window !== 'undefined') { window.location.href = '/pricing?from=hermes'; return; } onUpgradeClick?.(); }
        setNote(data?.error || 'Free limit poori ho gayi hai. Pro unlock karein.');
        return;
      }

      if (typeof data?.remainingFree === 'number') {
        setRemainingFree(data.remainingFree);
      }
      setOutputSteps(data.steps || []);
      setNote(
        isOwner
          ? 'Owner Unlimited Mode — skill sandbox mein execute ho gayi ($0 server cost).'
          : isPaidUser
          ? 'Pro Unlimited Mode — skill execute ho gayi.'
          : `Skill executed. Is IP par ${data.remainingFree} free runs baqi hain.`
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
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
              <Cpu size={21} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold tracking-tight">
                  Hermes Autonomous Skill Hub
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
                  <Layers size={11} /> 89 Verified Skills
                </span>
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
                Sandboxed autonomous agent with 89 pre-verified skills — competitor watch, social manager, browser &amp; WhatsApp/Telegram bridge.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => { if (typeof remainingFree === 'number' && remainingFree <= 0 && typeof window !== 'undefined') { window.location.href = '/pricing?from=hermes'; return; } setIsOpen(true); }}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-500"
          >
            Open Skill Hub <ExternalLink size={15} />
          </button>
        </div>
      </section>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hermes-hub-title"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0d111d] p-6 text-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Cpu className="text-cyan-400" size={20} />
                  <h2 id="hermes-hub-title" className="text-lg font-bold">
                    Hermes Autonomous Skill Hub
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    <ShieldCheck size={12} /> Sandboxed · Zero External API Bill
                  </span>
                  {!isOwner && !isPaidUser && (
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                      IP Trial: {remainingFree}/{FREE_RUN_LIMIT} Runs Left
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  89 verified skills bina kisi extra setup ke — har IP/Device par 5 free runs, us ke baad Pro Plan required.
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
              onSubmit={handleRunSkill}
              className="mt-5 rounded-xl border border-slate-800 bg-[#121726] p-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                    Select Verified Skill (89 Built-in)
                  </label>
                  <select
                    value={skill}
                    onChange={(e) => setSkill(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
                  >
                    {VERIFIED_SKILLS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                    Delivery Gateway
                  </label>
                  <select
                    value={gateway}
                    onChange={(e) => setGateway(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
                  >
                    {GATEWAYS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-3">
                <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                  Command / Task Prompt
                </label>
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. Monitor top 3 competitors & send daily WhatsApp hook brief"
                  className="w-full rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    isUnlimited || remainingFree > 0
                      ? 'bg-cyan-600 text-white hover:bg-cyan-500'
                      : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  }`}
                >
                  <Play size={15} />
                  {loading
                    ? 'Running Sandboxed Skill...'
                    : isUnlimited || remainingFree > 0
                    ? 'Run Autonomous Skill'
                    : 'Upgrade to Pro for Unlimited'}
                </button>

                {!isOwner && !isPaidUser && (
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <ShieldAlert size={13} className="text-amber-400" />
                    1 Free Trial per IP/Device · Multi-account repeat blocked
                  </span>
                )}
              </div>
            </form>

            {note && (
              <p className="mt-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-200">
                {note}
              </p>
            )}

            {outputSteps.length > 0 && (
              <div className="mt-4 rounded-xl border border-slate-800 bg-[#121726] p-4">
                <p className="text-xs font-semibold text-cyan-300">Sandboxed Execution Output</p>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                  {outputSteps.map((step, i) => (
                    <li key={i} className="rounded-lg bg-[#0b0e18] px-3 py-2 font-mono text-[11px]">
                      {step}
                    </li>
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
