'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check, Sparkles, MessageSquare, Image as ImageIcon, Cpu, Mic, Shield, Layers, FolderKanban, BarChart3, Lock } from 'lucide-react';

type TierKey = 'free' | 'go' | 'plus' | 'pro';

const PERSONAL_TIERS: Array<{
  key: TierKey;
  name: string;
  subtitle: string;
  caption: string;
  price: string;
  strike?: string;
  vatNote: string;
  cta: string;
  recommended?: boolean;
  features: Array<{ icon: React.ReactNode; text: string }>;
  footerLinks: Array<{ label: string; href: string }>;
}> = [
  {
    key: 'free',
    name: 'Free',
    subtitle: 'Try NEXORA',
    caption: 'Daily free trial across core creator cards.',
    price: '0',
    vatNote: '/ month ($0 API bill)',
    cta: 'Current starter tier',
    features: [
      { icon: <MessageSquare size={15} />, text: '5 daily free runs per IP/device' },
      { icon: <ImageIcon size={15} />, text: 'Basic hook bank & brief drafts' },
      { icon: <Cpu size={15} />, text: 'Standard AI chat & previews' },
      { icon: <Mic size={15} />, text: 'Browser-local fallback tools' },
      { icon: <Shield size={15} />, text: 'Ad-supported starter access' },
    ],
    footerLinks: [{ label: 'See billing help', href: '/contact' }],
  },
  {
    key: 'go',
    name: 'Go',
    subtitle: 'Expanded access',
    caption: 'More daily runs, reels packs, and faster queues.',
    price: '1,200',
    strike: '1,400',
    vatNote: '/ month (inclusive of VAT)',
    cta: 'Start Go',
    features: [
      { icon: <MessageSquare size={15} />, text: 'Extended Creator HQ & Playbook runs' },
      { icon: <ImageIcon size={15} />, text: 'Higher-volume Reels & carousel packs' },
      { icon: <Cpu size={15} />, text: 'Priority cloud queue access' },
      { icon: <FolderKanban size={15} />, text: 'Saved drafts & export presets' },
      { icon: <Shield size={15} />, text: 'Card-only checkout (no local wallets)' },
    ],
    footerLinks: [{ label: 'Learn more', href: '/guides' }],
  },
  {
    key: 'plus',
    name: 'Plus',
    subtitle: 'Advanced capabilities',
    caption: 'Full automation for creators and agencies.',
    price: '4,500',
    strike: '5,700',
    vatNote: '/ month (exclusive of VAT)',
    cta: 'Start Plus',
    recommended: true,
    features: [
      { icon: <Sparkles size={15} />, text: 'Sellbird Autopilot & Lead Studio' },
      { icon: <Layers size={15} />, text: 'Hermes skills & multi-channel briefs' },
      { icon: <Cpu size={15} />, text: 'Cloud FFmpeg render worker priority' },
      { icon: <FolderKanban size={15} />, text: '20 GB project & asset workspace' },
      { icon: <BarChart3 size={15} />, text: 'Growth intelligence & retention scores' },
      { icon: <Lock size={15} />, text: 'No ads across studio routes' },
    ],
    footerLinks: [{ label: 'Compare limits', href: '/dashboard' }],
  },
  {
    key: 'pro',
    name: 'Pro',
    subtitle: 'Frontier intelligence',
    caption: 'High-volume MCN, teams, and custom pipelines.',
    price: '20,999',
    vatNote: '/ month (card billing)',
    cta: 'Start Pro',
    features: [
      { icon: <Cpu size={15} />, text: 'Maximum throughput across all 5 engines' },
      { icon: <Layers size={15} />, text: 'MCN Hub & multi-channel publishing' },
      { icon: <BarChart3 size={15} />, text: 'Dedicated webhook & API automation' },
      { icon: <FolderKanban size={15} />, text: '100 GB storage & team seats' },
      { icon: <Sparkles size={15} />, text: 'Early access to new NEXORA modules' },
      { icon: <Lock size={15} />, text: 'No ads + priority support' },
    ],
    footerLinks: [
      { label: 'Learn about limits & promos', href: '/guides' },
      { label: 'I need help with a billing issue', href: '/contact' },
    ],
  },
];

function PricingInner() {
  const params = useSearchParams();
  const initialPlan = (params.get('plan') || 'plus').toLowerCase() as TierKey;
  const fromSource = params.get('from') || '';

  const [mode, setMode] = useState<'personal' | 'business'>('personal');
  const [email, setEmail] = useState('');
  const [loadingTier, setLoadingTier] = useState<TierKey | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const tiers = useMemo(() => {
    if (mode === 'business') {
      return PERSONAL_TIERS.map((t) =>
        t.key === 'plus' ? { ...t, recommended: true, subtitle: 'Team & agency workflows' } : t
      );
    }
    return PERSONAL_TIERS;
  }, [mode]);

  async function handleCheckout(tierKey: TierKey) {
    if (tierKey === 'free') {
      window.location.href = '/dashboard';
      return;
    }
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setStatusMsg('Enter your email above to open card checkout (Stripe / Lemon Squeezy / Paddle).');
      return;
    }
    setLoadingTier(tierKey);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, plan: tierKey, plan_tier: tierKey, mode, source: fromSource || 'pricing' }),
      });
      const data = await res.json();
      if (data?.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setStatusMsg(data?.message || data?.error || 'Checkout session ready once provider keys are set.');
    } catch {
      setStatusMsg('Network error starting checkout. Please try again.');
    } finally {
      setLoadingTier(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#0b0c0e] px-4 py-10 text-zinc-100">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col items-center gap-4">
          <div className="inline-flex rounded-full border border-white/10 bg-[#15171b] p-1">
            <button
              type="button"
              onClick={() => setMode('personal')}
              className={`rounded-full px-5 py-1.5 text-sm font-medium transition ${mode === 'personal' ? 'bg-[#2a2d34] text-white' : 'text-zinc-400 hover:text-white'}`}
            >
              Personal
            </button>
            <button
              type="button"
              onClick={() => setMode('business')}
              className={`rounded-full px-5 py-1.5 text-sm font-medium transition ${mode === 'business' ? 'bg-[#2a2d34] text-white' : 'text-zinc-400 hover:text-white'}`}
            >
              Business
            </button>
          </div>

          {fromSource && (
            <p className="text-xs text-zinc-400">
              Free trial reached on <span className="font-medium text-zinc-200">{fromSource}</span> — choose a plan to continue.
            </p>
          )}

          <div className="flex w-full max-w-md items-center gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email for card checkout (optional until upgrade)"
              className="w-full rounded-xl border border-white/10 bg-[#14161a] px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-sky-500 focus:outline-none"
            />
          </div>
          {statusMsg && <p className="text-xs text-amber-300">{statusMsg}</p>}
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          {tiers.map((tier) => {
            const isPlus = Boolean(tier.recommended);
            const isSelectedFromQuery = initialPlan === tier.key;
            return (
              <section
                key={tier.key}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition ${
                  isPlus
                    ? 'border-sky-500/40 bg-gradient-to-b from-[#13263d] to-[#0e1b2c]'
                    : isSelectedFromQuery
                    ? 'border-white/25 bg-[#14161a]'
                    : 'border-white/10 bg-[#14161a]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-semibold text-white">{tier.name}</h2>
                    {isPlus && (
                      <span className="rounded bg-[#1e4068] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-sky-200">
                        RECOMMENDED
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-2xl font-semibold text-white">{tier.subtitle}</p>
                  <p className="mt-1 text-xs text-zinc-400">{tier.caption}</p>

                  <button
                    type="button"
                    disabled={loadingTier === tier.key}
                    onClick={() => handleCheckout(tier.key)}
                    className={`mt-5 flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                      tier.key === 'free'
                        ? 'border border-white/10 bg-white/5 text-zinc-400'
                        : isPlus
                        ? 'bg-[#1d8cf8] text-white hover:bg-[#1577d8]'
                        : 'bg-white text-zinc-950 hover:bg-zinc-200'
                    }`}
                  >
                    {isPlus && <Sparkles size={15} />}
                    {loadingTier === tier.key ? 'Opening checkout...' : tier.cta}
                  </button>

                  <div className="mt-6 flex items-baseline gap-2">
                    <span className="text-xs text-zinc-400">Rs</span>
                    {tier.strike && (
                      <span className="text-lg text-zinc-500 line-through">{tier.strike}</span>
                    )}
                    <span className="text-3xl font-semibold tracking-tight text-white">{tier.price}</span>
                    <span className="text-xs text-zinc-400">{tier.vatNote}</span>
                  </div>

                  <ul className="mt-6 space-y-3.5 text-sm text-zinc-200">
                    {tier.features.map((f, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="mt-0.5 text-zinc-400">{f.icon}</span>
                        <span>{f.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 space-y-1.5 border-t border-white/10 pt-4 text-xs text-zinc-400">
                  {tier.footerLinks.map((lnk) => (
                    <div key={lnk.label}>
                      <a href={lnk.href} className="underline hover:text-zinc-200">
                        {lnk.label}
                      </a>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-zinc-500">
          <Check size={14} className="text-emerald-400" />
          <span>Card-only billing via Lemon Squeezy, Paddle, and Stripe.</span>
        </div>
      </div>
    </main>
  );
}

export default function PricingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0b0c0e] p-10 text-zinc-400">Loading plans...</div>}>
      <PricingInner />
    </Suspense>
  );
}
