'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import NexoraChatWorkspace from '@/components/NexoraChatWorkspace';
import ViralGrowthBar from '@/components/ViralGrowthBar';
import StartServicesLauncherModal from '@/components/StartServicesLauncherModal';
import CreatorHqEngineCard from '@/components/CreatorHqEngineCard';
import SellbirdAutopilotCard from '@/components/SellbirdAutopilotCard';
import ClaudePlaybookHubCard from '@/components/ClaudePlaybookHubCard';
import HermesSkillHubCard from '@/components/HermesSkillHubCard';
import LeadAutomationStudioCard from '@/components/LeadAutomationStudioCard';
import TeamUpdateMeetingCard from '@/components/TeamUpdateMeetingCard';
import InstallAppButton from '@/components/InstallAppButton';
import QuickPromptBar from '@/components/QuickPromptBar';
import {
  ArrowUpRight,
  Layers,
  Sparkles,
  LineChart,
  Film,
  Megaphone,
  ShieldCheck,
  LayoutDashboard,
  Trophy,
  Lock,
  Smartphone,
  Cpu,
  Clock,
  Brain,
  Check,
} from 'lucide-react';

function WhatsAppIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M20.52 3.48A11.82 11.82 0 0 0 12.07 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.31-1.65a11.86 11.86 0 0 0 5.76 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.47-8.44Zm-8.44 18.33h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.84 9.84 0 0 1-1.51-5.28c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 7c0 5.45-4.44 9.9-9.89 9.9Zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.11 3.22 5.11 4.52.71.31 1.27.49 1.7.63.72.23 1.37.2 1.89.12.58-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

const pillars = [
  { num: '01', title: 'Connect Everywhere', desc: 'WhatsApp remote bridge, browser workspace, and instant mobile PWA handoff.', icon: 'wa' as const },
  { num: '02', title: 'Self-Evolving Memory', desc: 'Persistent brain & harvest loops that retain hooks, edits, and project context.', icon: Brain },
  { num: '03', title: '2x/Day MCN Cadence', desc: 'Structured 19:00 & 20:30 PKT slots for Dastaan-e-Fatah and V Toon Cartoons.', icon: Clock },
  { num: '04', title: 'Autonomous Engines', desc: 'Creator HQ, Lead Studio, Hermes Hub, Sellbird, Playbooks, and team syncs.', icon: Cpu },
  { num: '05', title: 'Post-Suite Precision', desc: 'Pacing presets, LUT toggles, bilingual scripts, and retention diagnostics.', icon: Film },
  { num: '06', title: 'RLS Hardened Core', desc: 'Row-level security across Supabase tables with serverless-safe session rules.', icon: ShieldCheck },
];

const quickStudios = [
  { step: '01', title: 'Script Studio', subtitle: 'English + Urdu hooks', href: '/content-studio', icon: Sparkles, accent: 'from-violet-500/20 to-indigo-500/5 border-violet-400/25', badge: 'text-violet-300 bg-violet-500/15 border-violet-400/30' },
  { step: '02', title: 'Post-Suite Render', subtitle: 'LUTs, pacing & audio', href: '/studio', icon: Film, accent: 'from-rose-500/20 to-pink-500/5 border-rose-400/25', badge: 'text-rose-300 bg-rose-500/15 border-rose-400/30' },
  { step: '03', title: 'WhatsApp Bridge', subtitle: 'Mobile remote control', href: '/whatsapp-bridge', isWhatsApp: true, accent: 'from-emerald-500/20 to-teal-500/5 border-emerald-400/30', badge: 'nx-wa-badge' },
  { step: '04', title: 'Channels Hub', subtitle: 'Dastaan-e-Fatah & V Toon', href: '/mcn', icon: Layers, accent: 'from-amber-500/20 to-orange-500/5 border-amber-400/25', badge: 'text-amber-300 bg-amber-500/15 border-amber-400/30' },
];

const features = [
  { title: 'Creator Command Dashboard', description: 'Daily workflow, tasks, channel progress, and workspace overview.', href: '/dashboard', icon: LayoutDashboard, tone: 'text-violet-300 bg-violet-500/10 border-violet-400/25' },
  { title: 'MCN Command Hub', description: 'CTR, retention, and 2x/day schedules for Dastaan-e-Fatah & V Toon Cartoons.', href: '/mcn', icon: Layers, tone: 'text-amber-300 bg-amber-500/10 border-amber-400/25' },
  { title: 'Bilingual Content Studio', description: 'English & Urdu hooks, 19:00 and 20:30 PKT slots, episode planning.', href: '/content-studio', icon: Sparkles, tone: 'text-fuchsia-300 bg-fuchsia-500/10 border-fuchsia-400/25' },
  { title: 'Growth Intelligence', description: 'Retention & CTR diagnostics with measurable growth experiments.', href: '/growth-intelligence', icon: LineChart, tone: 'text-cyan-300 bg-cyan-500/10 border-cyan-400/25' },
  { title: 'NEXORA Post-Suite', description: 'Pacing presets, music modes, LUT toggles, and sound-check workflow.', href: '/studio', icon: Film, tone: 'text-rose-300 bg-rose-500/10 border-rose-400/25' },
  { title: 'Promotion Planner', description: 'Budget pacing, organic vs. paid plans, and spend guardrails.', href: '/promotion-planner', icon: Megaphone, tone: 'text-orange-300 bg-orange-500/10 border-orange-400/25' },
  { title: 'Challenges & Milestones', description: 'Daily publishing streaks and view milestones with accountability.', href: '/challenges', icon: Trophy, tone: 'text-yellow-300 bg-yellow-500/10 border-yellow-400/25' },
  { title: 'Security Shield', description: 'Account protection, session rules, and serverless security controls.', href: '/security', icon: Lock, tone: 'text-emerald-300 bg-emerald-500/10 border-emerald-400/25' },
  { title: 'Owner Admin Panel', description: 'Owner-locked controls, roster management, audit logs, and settings.', href: '/admin', icon: ShieldCheck, tone: 'text-indigo-300 bg-indigo-500/10 border-indigo-400/25' },
  { title: 'Offline Workspace & PWA', description: 'One-click PC & Android install with instant offline fallback.', href: '/offline', icon: Smartphone, tone: 'text-sky-300 bg-sky-500/10 border-sky-400/25' },
  { title: 'WhatsApp Remote Bridge', description: 'Scripts, research, and MCN commands from mobile WhatsApp.', href: '/whatsapp-bridge', isWhatsApp: true, tone: 'nx-wa-badge' },
];

const plans = [
  { name: 'Free', price: 'Rs 0', strike: '', tag: 'Starter', points: ['Core workspace preview', 'Public guides & sitemap', 'Standard rate limits'] },
  { name: 'Go', price: 'Rs 1,200', strike: 'Rs 1,400', tag: 'Creators', points: ['Fast AI chat workspace', 'Bilingual hook presets', 'Card checkout ready'] },
  { name: 'Plus', price: 'Rs 4,500', strike: 'Rs 5,700', tag: 'Popular', featured: true, points: ['MCN & Post-Suite workflows', 'Memory harvest hooks', 'Priority queue access'] },
  { name: 'Pro', price: 'Rs 20,999', strike: '', tag: 'Studio & MCN', points: ['Full autonomous engines', 'Multi-channel scale', 'Owner controls & audit'] },
];

export default function HomePage() {
  const [surface, setSurface] = useState<'workspace' | 'engines' | 'modules'>('workspace');

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const ratio = Math.min(Math.max(window.scrollY / max, 0), 1);
      document.documentElement.style.setProperty('--nx-scroll', ratio.toFixed(3));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        '.nx-spotlight, [role="dialog"], .fixed.inset-0 > div'
      );
      if (!target) return;
      target.classList.add('nx-spotlight', 'nx-motion-card', 'nx-press');
      const rect = target.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rx = ((0.5 - y / Math.max(rect.height, 1)) * 4.5).toFixed(2);
      const ry = ((x / Math.max(rect.width, 1) - 0.5) * 4.5).toFixed(2);
      target.style.setProperty('--mx', `${x}px`);
      target.style.setProperty('--my', `${y}px`);
      target.style.setProperty('--rx', `${rx}deg`);
      target.style.setProperty('--ry', `${ry}deg`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <main className="min-h-screen bg-[#05070d] text-slate-100 selection:bg-violet-500/30 selection:text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="nx-grid-bg absolute inset-0" />
        <div className="nx-aura nx-scroll-aura absolute -top-40 left-1/2 h-[460px] w-[860px] -translate-x-1/2 rounded-full bg-violet-600/20 blur-[140px]" />
        <div className="nx-aura absolute bottom-[-160px] right-[-80px] h-[360px] w-[540px] rounded-full bg-emerald-500/12 blur-[140px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        {/* Sticky Top Bar */}
        <header className="nx-spotlight nx-motion-card nx-fade-up sticky top-3 z-30 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#090d18]/85 px-5 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-400 via-indigo-500 to-emerald-400 text-sm font-black text-slate-950 shadow-lg shadow-violet-600/30">
              NX
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-wide text-white">NEXORA</span>
                <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                  v2026.12
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Autonomous Creator &amp; MCN OS</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/whatsapp-bridge"
              className="nx-wa-badge inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition hover:brightness-110"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" />
              WhatsApp Bridge
            </Link>
            <Link
              href="/chat"
              className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-white/25 hover:bg-white/10"
            >
              Open Full Chat
            </Link>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('nexora:open-ask'))}
              className="rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-violet-100"
            >
              Ask NEXORA AI
            </button>
            <InstallAppButton />
          </div>
        </header>

        {/* 1st: Editorial Hero */}
        <section className="nx-fade-up mx-auto mt-10 max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3.5 py-1 text-xs font-medium text-violet-200">
            <Sparkles className="h-3.5 w-3.5" />
            STUDIO COMMAND WORKSPACE
          </div>
          <h1 className="mt-4 bg-gradient-to-b from-white via-white to-slate-400 bg-clip-text text-3xl font-semibold tracking-tight text-transparent sm:text-5xl">
            Build, edit, and scale channels from one calm cockpit.
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            Command center, MCN schedules, bilingual scripts, post-suite workflows, and self-evolving AI — crafted for first-impression clarity.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:brightness-110"
            >
              Launch Command Center
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/mcn"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-white/30 hover:bg-white/[0.08]"
            >
              Explore MCN Hub
            </Link>
          </div>
        </section>

        {/* 2nd: Ask NEXORA AI (Single Instance) */}
        <section className="nx-fade-up mt-8">
          <div className="nx-spotlight nx-motion-card nx-frame-glow overflow-hidden rounded-3xl border border-emerald-400/25 bg-[#090d18]/95 p-3 sm:p-4">
            <NexoraChatWorkspace />
          </div>
        </section>

        {/* Quick Prompt + Viral Growth Strip */}
        <section className="nx-fade-up mt-6 space-y-3">
          <div className="nx-spotlight nx-motion-card rounded-2xl border border-white/10 bg-[#0b101d]/90 p-3">
            <QuickPromptBar />
          </div>
          <ViralGrowthBar />
        </section>

        {/* Studio Cards Strip */}
        <section className="nx-fade-up mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickStudios.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className={`nx-spotlight nx-motion-card group flex items-center justify-between gap-3 rounded-2xl border bg-gradient-to-br p-4 ${item.accent}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${item.badge}`}>
                    {item.isWhatsApp ? <WhatsAppIcon className="h-4 w-4" /> : Icon && <Icon className="h-4 w-4" />}
                  </div>
                  <div>
                    <span className="font-mono text-[11px] text-slate-400">{item.step}</span>
                    <h2 className="mt-0.5 text-sm font-semibold text-white">{item.title}</h2>
                    <p className="text-xs text-slate-300/80">{item.subtitle}</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            );
          })}
        </section>

        {/* Tabbed Engines & All Modules */}
        <section className="nx-fade-up mt-8">
          <div className="nx-spotlight nx-frame-glow overflow-hidden rounded-3xl border border-white/10 bg-[#090d18]/95">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.02] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                <span className="ml-2 font-mono text-xs text-slate-400">nexora://suite</span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-[#060912] p-1">
                {(['engines', 'modules', 'workspace'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSurface(tab)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                      surface === tab
                        ? 'bg-violet-500/20 text-white ring-1 ring-violet-400/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab === 'engines' ? 'Autonomous Engines' : tab === 'modules' ? 'All Modules' : 'Chat Focus'}
                  </button>
                ))}
              </div>

              <StartServicesLauncherModal />
            </div>

            <div className="p-4 sm:p-6">
              {surface === 'engines' && (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  <CreatorHqEngineCard />
                  <LeadAutomationStudioCard />
                  <HermesSkillHubCard />
                  <SellbirdAutopilotCard />
                  <ClaudePlaybookHubCard />
                  <TeamUpdateMeetingCard />
                </div>
              )}

              {surface === 'modules' && (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {features.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="nx-spotlight nx-motion-card group flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4 hover:border-violet-400/35 hover:bg-white/[0.05]"
                      >
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${item.tone}`}>
                          {item.isWhatsApp ? <WhatsAppIcon className="h-4 w-4" /> : Icon && <Icon className="h-4 w-4" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-white group-hover:text-violet-200">{item.title}</span>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:text-white" />
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.description}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              {surface === 'workspace' && (
                <div className="space-y-4">
                  <p className="text-xs text-slate-400">
                    Ask NEXORA AI is already pinned at the top of the page. Use the tabs above to inspect Autonomous Engines or All Modules.
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {features.slice(0, 6).map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="nx-spotlight nx-motion-card flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.02] p-4 hover:border-violet-400/35"
                        >
                          <div className="flex items-center gap-3">
                            <div className={`flex h-8 w-8 items-center justify-center rounded-lg border ${item.tone}`}>
                              {item.isWhatsApp ? <WhatsAppIcon className="h-4 w-4" /> : Icon && <Icon className="h-4 w-4" />}
                            </div>
                            <span className="text-sm font-medium text-white">{item.title}</span>
                          </div>
                          <ArrowUpRight className="h-4 w-4 text-slate-400" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Numbered 01-06 Architecture */}
        <section className="nx-fade-up mt-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-violet-300">Architecture</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Six core systems, zero scattered tabs.
              </h2>
            </div>
            <Link href="/security" className="text-xs font-medium text-emerald-300 hover:underline">
              RLS Security Active
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pillars.map((p) => {
              const Icon = p.icon === 'wa' ? null : p.icon;
              return (
                <div
                  key={p.num}
                  className="nx-spotlight nx-motion-card rounded-2xl border border-white/10 bg-[#0b101d]/80 p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-violet-300">{p.num}</span>
                    <div className={`flex h-8 w-8 items-center justify-center rounded-lg border ${p.icon === 'wa' ? 'nx-wa-badge' : 'border-white/10 bg-white/[0.04] text-slate-200'}`}>
                      {p.icon === 'wa' ? <WhatsAppIcon className="h-4 w-4" /> : Icon && <Icon className="h-4 w-4" />}
                    </div>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-white">{p.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{p.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Plans Matrix */}
        <section className="nx-fade-up mt-14">
          <div className="mb-6">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-violet-300">Plans</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Simple monthly tiers.
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`nx-spotlight nx-motion-card flex flex-col justify-between rounded-2xl border p-5 ${
                  plan.featured
                    ? 'border-violet-400/45 bg-gradient-to-b from-violet-500/15 to-[#0b101d]'
                    : 'border-white/10 bg-[#0b101d]/80'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">{plan.name}</span>
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] text-slate-300">
                      {plan.tag}
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-white">{plan.price}</span>
                    {plan.strike && <span className="text-xs text-slate-500 line-through">{plan.strike}</span>}
                  </div>
                  <ul className="mt-4 space-y-2 text-xs text-slate-300">
                    {plan.points.map((pt) => (
                      <li key={pt} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/dashboard"
                  className="mt-6 block rounded-xl border border-white/15 bg-white/[0.05] py-2.5 text-center text-xs font-semibold text-white transition hover:bg-white/15"
                >
                  Select {plan.name}
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}