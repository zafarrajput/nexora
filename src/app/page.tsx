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
  WifiOff,
  MessageSquare,
  SlidersHorizontal,
} from 'lucide-react';

const features = [
  { title: 'Creator Command Dashboard', description: 'Daily workflow, tasks, channel progress, and workspace overview.', href: '/dashboard', icon: LayoutDashboard },
  { title: 'MCN Command Hub', description: 'CTR, retention, and 2x/day schedules for Dastaan-e-Fatah & V Toon Cartoons.', href: '/mcn', icon: Layers },
  { title: 'Bilingual Content Studio', description: 'English & Urdu hooks, 19:00 and 20:30 PKT slots, episode planning.', href: '/content-studio', icon: Sparkles },
  { title: 'Growth Intelligence', description: 'Retention & CTR diagnostics with measurable growth experiments.', href: '/growth-intelligence', icon: LineChart },
  { title: 'NEXORA Post-Suite', description: 'Pacing presets, music modes, LUT toggles, and sound-check workflow.', href: '/studio', icon: Film },
  { title: 'Promotion Planner', description: 'Budget pacing, organic vs. paid plans, and spend guardrails.', href: '/promotion-planner', icon: Megaphone },
  { title: 'Challenges & Milestones', description: 'Daily publishing streaks and view milestones with accountability.', href: '/challenges', icon: Trophy },
  { title: 'Security Shield', description: 'Account protection, session rules, and serverless security controls.', href: '/security', icon: Lock },
  { title: 'Owner Admin Panel', description: 'Owner-locked controls, roster management, audit logs, and settings.', href: '/admin', icon: ShieldCheck },
  { title: 'Offline Workspace & PWA', description: 'One-click PC & Android install with instant offline fallback.', href: '/offline', icon: WifiOff },
  { title: 'WhatsApp Remote Bridge', description: 'Scripts, research, and MCN commands from mobile WhatsApp.', href: '/whatsapp-bridge', icon: MessageSquare },
];

const quickStudios = [
  { step: '01', title: 'Script Studio', subtitle: 'English + Urdu hooks', href: '/content-studio', accent: 'from-violet-500/20 to-indigo-500/5 border-violet-400/25' },
  { step: '02', title: 'Post-Suite Render', subtitle: 'LUTs, pacing & audio', href: '/studio', accent: 'from-emerald-500/20 to-teal-500/5 border-emerald-400/25' },
  { step: '03', title: 'WhatsApp Bridge', subtitle: 'Mobile remote control', href: '/whatsapp-bridge', accent: 'from-sky-500/20 to-cyan-500/5 border-sky-400/25' },
  { step: '04', title: 'Channels Hub', subtitle: 'Dastaan-e-Fatah & V Toon', href: '/mcn', accent: 'from-amber-500/20 to-orange-500/5 border-amber-400/25' },
];

export default function HomePage() {
  const [showEngines, setShowEngines] = useState(true);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        '.nx-spotlight, [role="dialog"], .fixed.inset-0 > div'
      );
      if (!target) return;
      target.classList.add('nx-spotlight');
      const rect = target.getBoundingClientRect();
      target.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      target.style.setProperty('--my', `${e.clientY - rect.top}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <main className="min-h-screen bg-[#06080f] text-slate-100 selection:bg-violet-500/30 selection:text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="nx-aura absolute -top-36 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-violet-600/20 blur-[130px]" />
        <div className="nx-aura absolute bottom-[-140px] right-[-80px] h-[340px] w-[520px] rounded-full bg-emerald-500/12 blur-[130px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="nx-spotlight nx-fade-up sticky top-3 z-30 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0b101d]/85 px-5 py-3.5 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-emerald-400 text-sm font-bold text-slate-950 shadow-lg shadow-violet-600/30">
              NX
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-wide text-white">NEXORA</span>
                <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                  LIVE OS
                </span>
              </div>
              <p className="text-xs text-slate-400">Creator &amp; MCN Growth System</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/chat" className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-white/20 hover:bg-white/10">
              Full Chat
            </Link>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('nexora:open-ask'))}
              className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/25"
            >
              Ask NEXORA AI
            </button>
            <InstallAppButton />
          </div>
        </header>

        <section className="nx-fade-up mt-8 grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="space-y-3 lg:col-span-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-[11px] font-medium text-violet-200">
              <Sparkles className="h-3.5 w-3.5" />
              STUDIO COMMAND WORKSPACE
            </div>
            <h1 className="bg-gradient-to-r from-white via-white to-violet-200 bg-clip-text text-3xl font-semibold tracking-tight text-transparent sm:text-5xl">
              Build, edit, and scale channels from one calm cockpit.
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
              Command center, MCN schedules, bilingual scripts, post-suite workflows, and self-evolving AI — crafted for first-impression clarity.
            </p>
          </div>

          <div className="nx-spotlight grid grid-cols-3 gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] p-3 lg:col-span-4">
            <div className="rounded-xl bg-white/[0.03] p-3">
              <div className="text-lg font-semibold text-white">2x/day</div>
              <div className="text-[11px] text-slate-400">MCN Cadence</div>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-3">
              <div className="text-lg font-semibold text-emerald-300">RLS ON</div>
              <div className="text-[11px] text-slate-400">Supabase</div>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-3">
              <div className="text-lg font-semibold text-violet-300">PWA</div>
              <div className="text-[11px] text-slate-400">Web &amp; Mobile</div>
            </div>
          </div>
        </section>

        <section className="nx-fade-up mt-6 space-y-3">
          <div className="nx-spotlight rounded-2xl border border-white/10 bg-[#0c111f]/90 p-3">
            <QuickPromptBar />
          </div>
          <ViralGrowthBar />
        </section>

        <section className="nx-fade-up mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickStudios.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className={`nx-spotlight group flex items-center justify-between rounded-2xl border bg-gradient-to-br p-4 transition duration-300 hover:-translate-y-0.5 hover:border-white/30 ${item.accent}`}
            >
              <div>
                <span className="font-mono text-[11px] text-slate-400">{item.step}</span>
                <h2 className="mt-0.5 text-sm font-semibold text-white">{item.title}</h2>
                <p className="text-xs text-slate-300/80">{item.subtitle}</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          ))}
        </section>

        <section className="nx-fade-up mt-8 grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="nx-spotlight overflow-hidden rounded-2xl border border-white/10 bg-[#0c111f]/90 p-1">
              <NexoraChatWorkspace />
            </div>

            <div className="nx-spotlight rounded-2xl border border-white/10 bg-[#0c111f]/75 p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-violet-300" />
                  <h2 className="text-sm font-semibold text-white">Autonomous Engines</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowEngines((prev) => !prev)}
                  className="rounded-lg border border-white/10 px-2.5 py-1 text-xs text-slate-300 hover:bg-white/5"
                >
                  {showEngines ? 'Collapse' : 'Expand'}
                </button>
              </div>

              {showEngines && (
                <div className="grid gap-4 md:grid-cols-2">
                  <CreatorHqEngineCard />
                  <LeadAutomationStudioCard />
                  <HermesSkillHubCard />
                  <SellbirdAutopilotCard />
                  <ClaudePlaybookHubCard />
                  <TeamUpdateMeetingCard />
                </div>
              )}
            </div>
          </div>

          <aside className="space-y-4 lg:col-span-5">
            <div className="nx-spotlight rounded-2xl border border-white/10 bg-[#0c111f]/85 p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-white">Platform Modules</h2>
                  <p className="text-xs text-slate-400">Direct routes across your workspace</p>
                </div>
                <StartServicesLauncherModal />
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                {features.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="nx-spotlight group flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 transition hover:border-violet-400/35 hover:bg-white/[0.05]"
                    >
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#12182b] text-violet-300">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-white group-hover:text-violet-200">
                            {item.title}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-500 transition group-hover:text-white" />
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                          {item.description}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}