'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Sparkles,
  Flame,
  Radar,
  Cpu,
  Bot,
  Workflow,
  Users,
  ShieldCheck,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';

type TierKey = 'free' | 'go' | 'plus' | 'pro';

type TierConfig = {
  key: TierKey;
  badge: string;
  modelName: string;
  tagline: string;
  price: string;
  strike?: string;
  billingNote: string;
  cta: string;
  featured?: boolean;
  accentRing: string;
  glowClass: string;
  engines: Array<{ icon: React.ReactNode; label: string; detail: string }>;
  links: Array<{ label: string; href: string }>;
};

const NEXORA_TIERS: TierConfig[] = [
  {
    key: 'free',
    badge: 'STARTER TRIAL',
    modelName: 'NEXORA Lite',
    tagline: 'Daily IP trial across core engines before upgrading.',
    price: '0',
    billingNote: '/ month · $0 API bill',
    cta: 'Continue on Lite',
    accentRing: 'border-slate-800/90 hover:border-slate-600/80',
    glowClass: 'from-slate-900/90 via-[#0d111a] to-[#090c12]',
    engines: [
      { icon: <Flame size={15} />, label: 'Creator HQ', detail: '5 daily IP runs' },
      { icon: <Radar size={15} />, label: 'Lead Engine', detail: '25 trial leads/day' },
      { icon: <Workflow size={15} />, label: '8-Track Playbook', detail: 'Starter briefs' },
      { icon: <ShieldCheck size={15} />, label: 'Browser Fallback', detail: 'Local studio preview' },
    ],
    links: [{ label: 'Billing support', href: '/contact' }],
  },
  {
    key: 'go',
    badge: 'CREATOR ENGINE',
    modelName: 'NEXORA Go',
    tagline: 'Expanded daily runs for solo creators & editors.',
    price: '1,200',
    strike: '1,400',
    billingNote: '/ month · card-only',
    cta: 'Activate Go',
    accentRing: 'border-cyan-500/25 hover:border-cyan-400/60',
    glowClass: 'from-cyan-950/45 via-[#0c1320] to-[#090c12]',
    engines: [
      { icon: <Flame size={15} />, label: 'Creator HQ', detail: 'High-limit daily packs' },
      { icon: <Cpu size={15} />, label: 'Hermes Skill Hub', detail: 'Autonomous skill runs' },
      { icon: <Workflow size={15} />, label: 'Playbook Studio', detail: 'Hooks, scripts & CTAs' },
      { icon: <ShieldCheck size={15} />, label: 'Card Checkout', detail: 'No local wallets' },
    ],
    links: [{ label: 'Workflow guides', href: '/guides' }],
  },
  {
    key: 'plus',
    badge: 'RECOMMENDED',
    modelName: 'NEXORA Plus',
    tagline: 'Full autonomous stack for agencies & growth teams.',
    price: '4,500',
    strike: '5,700',
    billingNote: '/ month · priority queue',
    cta: 'Launch Plus',
    featured: true,
    accentRing: 'border-indigo-400/50 hover:border-indigo-300/80',
    glowClass: 'from-indigo-950/75 via-[#111936] to-[#090d1a]',
    engines: [
      { icon: <Bot size={15} />, label: 'Sellbird Autopilot', detail: '24/7 outreach pipelines' },
      { icon: <Radar size={15} />, label: 'Lead Automation', detail: 'Deep extraction & CRM' },
      { icon: <Users size={15} />, label: 'AI Agent Studio', detail: 'Live briefings & agents' },
      { icon: <Cpu size={15} />, label: 'Render Worker', detail: 'Priority FFmpeg queue' },
      { icon: <Flame size={15} />, label: 'Ad-Free Workspace', detail: 'Zero studio interruptions' },
    ],
    links: [{ label: 'Open Dashboard', href: '/dashboard' }],
  },
  {
    key: 'pro',
    badge: 'MCN & SCALE',
    modelName: 'NEXORA Pro',
    tagline: 'Multi-channel MCN, webhooks, and high-volume seats.',
    price: '20,999',
    billingNote: '/ month · enterprise card',
    cta: 'Scale with Pro',
    accentRing: 'border-amber-400/30 hover:border-amber-300/70',
    glowClass: 'from-amber-950/35 via-[#14121d] to-[#090c12]',
    engines: [
      { icon: <Users size={15} />, label: 'MCN Hub', detail: 'Multi-channel rosters' },
      { icon: <Bot size={15} />, label: 'All 5 Engines', detail: 'Max throughput & API' },
      { icon: <Workflow size={15} />, label: 'Webhook Sync', detail: 'Custom automation hooks' },
      { icon: <Cpu size={15} />, label: '100 GB Vault', detail: 'Assets, teams & priority' },
    ],
    links: [
      { label: 'Limits & promos', href: '/guides' },
      { label: 'Billing desk', href: '/contact' },
    ],
  },
];

function NexoraPricingContent() {
  const params = useSearchParams();
  const initialPlan = (params.get('plan') || 'plus').toLowerCase() as TierKey;
  const fromSource = params.get('from') || '';

  const [scope, setScope] = useState<'personal' | 'business'>('personal');
  const [email, setEmail] = useState('');
  const [loadingTier, setLoadingTier] = useState<TierKey | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const tiers = useMemo(() => {
    if (scope === 'business') {
      return NEXORA_TIERS.map((t) =>
        t.key === 'pro'
          ? { ...t, featured: true, badge: 'TEAM RECOMMENDED' }
          : t.key === 'plus'
          ? { ...t, featured: false, badge: 'AGENCY STACK' }
          : t
      );
    }
    return NEXORA_TIERS;
  }, [scope]);

  async function handleSelectPlan(tier: TierKey) {
    if (tier === 'free') {
      window.location.href = '/dashboard';
      return;
    }
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setNotice('Enter your billing email above to start Stripe, Lemon Squeezy, or Paddle checkout.');
      return;
    }
    setLoadingTier(tier);
    setNotice(null);
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          plan: tier,
          plan_tier: tier,
          scope,
          source: fromSource || 'pricing',
        }),
      });
      const data = await res.json();
      if (data?.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setNotice(data?.message || data?.error || 'Checkout session prepared; connect provider keys in Vercel.');
    } catch {
      setNotice('Could not reach checkout service. Please retry.');
    } finally {
      setLoadingTier(null);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#06080d] px-4 py-12 text-slate-100">
      <style jsx global>{`
        @keyframes nexoraFloatIn {
          from { opacity: 0; transform: translateY(18px) scale(0.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes nexoraAura {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); opacity: 0.45; }
          50% { transform: translate3d(18px, -14px, 0) scale(1.08); opacity: 0.72; }
        }
        .nexora-card-anim {
          animation: nexoraFloatIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .nexora-aura {
          animation: nexoraAura 9s ease-in-out infinite;
        }
      `}</style>

      <div className="pointer-events-none absolute -top-28 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[130px] nexora-aura" />
      <div className="pointer-events-none absolute bottom-0 right-10 h-64 w-72 rounded-full bg-cyan-500/10 blur-[120px] nexora-aura" />

      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-200">
            <Sparkles size={13} />
            NEXORA Engine Access
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Unlock full autonomous runs
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {fromSource
              ? `Trial reached on ${fromSource} — pick a NEXORA model tier to continue.`
              : 'Built for Creator HQ, Sellbird Autopilot, Hermes Skills, Lead Engine, and AI Agent Studio.'}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex rounded-xl border border-slate-800 bg-[#0d121c] p-1">
              {(['personal', 'business'] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setScope(item)}
                  className={`rounded-lg px-4 py-1.5 text-xs font-semibold capitalize transition-all duration-200 ${
                    scope === item
                      ? 'bg-indigo-600 text-white shadow-[0_0_20px_rgba(99,102,241,0.45)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Billing email (e.g. name@domain.com)"
              className="w-full max-w-xs rounded-xl border border-slate-800 bg-[#0d121c] px-4 py-2 text-sm text-white placeholder:text-slate-500 transition focus:border-indigo-400 focus:outline-none"
            />
          </div>

          {notice && (
            <p className="mt-3 text-xs font-medium text-amber-300">{notice}</p>
          )}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          {tiers.map((tier, index) => {
            const isHighlighted = Boolean(tier.featured) || initialPlan === tier.key;
            return (
              <article
                key={tier.key}
                style={{ animationDelay: `${index * 80}ms` }}
                className={`nexora-card-anim group relative flex flex-col justify-between rounded-2xl border bg-gradient-to-b p-6 transition-all duration-300 hover:-translate-y-1.5 ${tier.glowClass} ${tier.accentRing} ${
                  tier.featured ? 'ring-1 ring-indigo-400/40 shadow-[0_20px_60px_-15px_rgba(79,70,229,0.35)]' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold tracking-[0.14em] text-slate-400">
                      {tier.key.toUpperCase()}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wider ${
                        tier.featured
                          ? 'bg-indigo-500/25 text-indigo-200 border border-indigo-400/30'
                          : 'bg-slate-800/80 text-slate-300'
                      }`}
                    >
                      {tier.badge}
                    </span>
                  </div>

                  <h2 className="mt-4 text-xl font-bold text-white">{tier.modelName}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{tier.tagline}</p>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="text-xs font-medium text-slate-400">Rs</span>
                    {tier.strike && (
                      <span className="text-sm text-slate-500 line-through">{tier.strike}</span>
                    )}
                    <span className="text-3xl font-extrabold tracking-tight text-white">{tier.price}</span>
                    <span className="text-[11px] text-slate-400">{tier.billingNote}</span>
                  </div>

                  <button
                    type="button"
                    disabled={loadingTier === tier.key}
                    onClick={() => handleSelectPlan(tier.key)}
                    className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                      tier.key === 'free'
                        ? 'border border-slate-700 bg-slate-900/80 text-slate-300 hover:bg-slate-800'
                        : isHighlighted
                        ? 'bg-indigo-500 text-white shadow-[0_0_24px_rgba(99,102,241,0.45)] hover:bg-indigo-400'
                        : 'bg-white text-slate-950 hover:bg-slate-200'
                    }`}
                  >
                    <span>{loadingTier === tier.key ? 'Connecting...' : tier.cta}</span>
                    <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>

                  <ul className="mt-6 space-y-3 border-t border-white/10 pt-5 text-xs text-slate-200">
                    {tier.engines.map((eng) => (
                      <li key={eng.label} className="flex items-start justify-between gap-2">
                        <span className="flex items-center gap-2 font-medium text-slate-200">
                          <span className="text-indigo-300">{eng.icon}</span>
                          {eng.label}
                        </span>
                        <span className="text-right text-[11px] text-slate-400">{eng.detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 flex flex-wrap gap-3 border-t border-white/10 pt-3.5 text-[11px] text-slate-400">
                  {tier.links.map((lnk) => (
                    <a key={lnk.label} href={lnk.href} className="hover:text-white underline-offset-4 hover:underline">
                      {lnk.label}
                    </a>
                  ))}
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
          <CheckCircle2 size={14} className="text-emerald-400" />
          <span>Card-only billing wired for Lemon Squeezy, Paddle & Stripe webhooks.</span>
        </div>
      </div>
    </main>
  );
}

export default function PricingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#06080d] p-10 text-slate-400">Loading NEXORA plans...</div>}>
      <NexoraPricingContent />
    </Suspense>
  );
}
