'use client';

import NexoraChatWorkspace from '@/components/NexoraChatWorkspace';
import ViralGrowthBar from '@/components/ViralGrowthBar';
import StartServicesLauncherModal from '@/components/StartServicesLauncherModal';
import CreatorHqEngineCard from '@/components/CreatorHqEngineCard';
import SellbirdAutopilotCard from '@/components/SellbirdAutopilotCard';
import ClaudePlaybookHubCard from '@/components/ClaudePlaybookHubCard';
import HermesSkillHubCard from '@/components/HermesSkillHubCard';
import LeadAutomationStudioCard from '@/components/LeadAutomationStudioCard';
import TeamUpdateMeetingCard from '@/components/TeamUpdateMeetingCard';
import Link from 'next/link';
import {
  ArrowRight,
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
} from 'lucide-react';
import InstallAppButton from '@/components/InstallAppButton';
import QuickPromptBar from '@/components/QuickPromptBar';

const features = [
  {
    title: 'Creator Command Dashboard',
    description: 'Daily workflow, tasks, channel progress, and quick workspace overview in one view.',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'MCN Command Hub',
    description: 'Live CTR, retention, and 2x/day schedules for Dastaan-e-Fatah and V Toon Cartoons.',
    href: '/mcn',
    icon: Layers,
  },
  {
    title: 'Bilingual Content Studio',
    description: 'English and Urdu hooks, 19:00 and 20:30 PKT slots, and fast episode planning.',
    href: '/content-studio',
    icon: Sparkles,
  },
  {
    title: 'Growth Intelligence',
    description: 'Diagnose retention and CTR bottlenecks and track measurable growth experiments.',
    href: '/growth-intelligence',
    icon: LineChart,
  },
  {
    title: 'NEXORA Post-Suite',
    description: 'Pacing presets, trending music modes, LUT toggles, and quick sound-check workflow.',
    href: '/studio',
    icon: Film,
  },
  {
    title: 'Promotion Planner',
    description: 'Budget pacing, organic vs. paid campaign plans, and spend guardrails.',
    href: '/promotion-planner',
    icon: Megaphone,
  },
  {
    title: 'Challenges & Milestones',
    description: 'Daily publishing streaks and view milestones with clear accountability.',
    href: '/challenges',
    icon: Trophy,
  },
  {
    title: 'Security Shield',
    description: 'Account protection, session rules, and serverless-safe security controls.',
    href: '/security',
    icon: Lock,
  },
  {
    title: 'Owner Admin Panel',
    description: 'Owner-locked controls, roster management, audit logs, and system settings.',
    href: '/admin',
    icon: ShieldCheck,
  },
  {
    title: 'Offline Workspace & PWA',
    description: 'One-click PC and Android app install with instant offline fallback support.',
    href: '/offline',
    icon: WifiOff,
  },
  {
    title: 'WhatsApp Remote Bridge',
    description: 'Run scripts, competitor research, and MCN commands from mobile WhatsApp while your email-linked PC is online.',
    href: '/whatsapp-bridge',
    icon: MessageSquare,
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#0b0d14] text-white">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <header className="flex flex-col gap-6 border-b border-white/10 pb-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8b7dff]">
              NEXORA PLATFORM
            </p>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              Creator &amp; MCN Growth System
            </h1>
            <p className="text-base text-slate-300">
              Explore the full workspace first ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â command center, MCN channels, post-suite, growth
              intelligence, WhatsApp bridge, and security ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â before signing up or installing the app.
            </p>
          </div>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event('nexora:open-ask'))}
          className="mt-2 flex w-full items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-left text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20"
        >
          <span>Ask NEXORA AI</span>
          <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold">LIVE</span>
        </button>
          <div className="flex flex-wrap items-center gap-3">
            <InstallAppButton className="inline-flex items-center gap-2 rounded-xl bg-[#6d5dfc] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5c4cf0]" />
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Open Command Center <ArrowRight size={16} />
            </Link>
          </div>
        </header>

        <QuickPromptBar />
      <StartServicesLauncherModal role="owner" userEmail="zafarrajput@gmail.com" />
      <ViralGrowthBar />
      <NexoraChatWorkspace />

        <section className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
              Super Easy Mode ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â 1-Tap Mein Kaam Shuru Karein
            </h2>
            <span className="text-xs text-emerald-200/80">No training needed</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/content-studio" className="rounded-xl bg-[#6d5dfc] p-4 text-center font-bold text-white shadow-lg transition hover:bg-[#5c4cf0]">
              1. Script Likho
              <span className="mt-1 block text-xs font-normal text-white/85">English + Urdu 1 click mein</span>
            </Link>
            <Link href="/studio" className="rounded-xl bg-emerald-600 p-4 text-center font-bold text-white shadow-lg transition hover:bg-emerald-500">
              2. Free Video Banao
              <span className="mt-1 block text-xs font-normal text-white/85">Bina kisi extension ke render</span>
            </Link>
            <Link href="/whatsapp-bridge" className="rounded-xl bg-sky-600 p-4 text-center font-bold text-white shadow-lg transition hover:bg-sky-500">
              3. WhatsApp Se Chalao
              <span className="mt-1 block text-xs font-normal text-white/85">Mobile se 1 tap control</span>
            </Link>
            <Link href="/mcn" className="rounded-xl bg-amber-600 p-4 text-center font-bold text-white shadow-lg transition hover:bg-amber-500">
              4. Channels Dekho
              <span className="mt-1 block text-xs font-normal text-white/85">Dastaan-e-Fatah &amp; V Toon</span>
            </Link>
          </div>
        </section>
      <div className="mt-4"><TeamUpdateMeetingCard role="owner" />
      <div className="mt-3"><LeadAutomationStudioCard role="owner" /></div>
      <div className="mt-3"><HermesSkillHubCard role="owner" /></div>
      <div className="mt-3"><ClaudePlaybookHubCard role="owner" /></div>
      <div className="mt-3"><SellbirdAutopilotCard role="owner" /></div>
      <div className="mt-3"><CreatorHqEngineCard role="owner" /></div></div>

        <section className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3.5 text-xs text-slate-300">
          <span className="font-semibold text-white">Active Roster:</span>
          <span>Dastaan-e-Fatah (@DastaanEFatah)</span>
          <span className="text-white/25">ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¢</span>
          <span>V Toon Cartoons (@VToonCartoons)</span>
          <span className="text-white/25">ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¢</span>
          <span>2x/day Cadence</span>
          <span className="text-white/25">ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¢</span>
          <span className="rounded-full bg-[#6d5dfc]/20 px-2.5 py-0.5 font-medium text-[#a99eff]">
            11 Core Modules
          </span>
        </section>

        <section className="mt-8 rounded-2xl border border-white/10 bg-[#121624] p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#9c8eff]">
              Start Here ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â 3-Step Workflow
            </h2>
            <span className="text-xs text-slate-400">Under 2 minutes</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Link href="/mcn" className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 transition hover:border-[#6d5dfc]/60">
              <p className="text-xs font-semibold text-[#a99eff]">Step 1</p>
              <p className="mt-1 text-sm font-semibold text-white">Select MCN Channel</p>
              <p className="mt-0.5 text-xs text-slate-300">Open Dastaan-e-Fatah or V Toon Cartoons and verify guardrails.</p>
            </Link>
            <Link href="/content-studio" className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 transition hover:border-[#6d5dfc]/60">
              <p className="text-xs font-semibold text-[#a99eff]">Step 2</p>
              <p className="mt-1 text-sm font-semibold text-white">Draft Bilingual Script</p>
              <p className="mt-0.5 text-xs text-slate-300">Lock English + Urdu hooks for the 19:00 and 20:30 PKT slots.</p>
            </Link>
            <Link href="/studio" className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 transition hover:border-[#6d5dfc]/60">
              <p className="text-xs font-semibold text-[#a99eff]">Step 3</p>
              <p className="mt-1 text-sm font-semibold text-white">Run Post-Suite &amp; Track</p>
              <p className="mt-0.5 text-xs text-slate-300">Apply edit presets, then monitor CTR in Growth Intelligence.</p>
            </Link>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Core Features</h2>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
              Live Preview
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121624] p-5 transition hover:border-[#6d5dfc]/60 hover:bg-[#171c2e]"
                >
                  <div className="space-y-3">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#6d5dfc]/15 text-[#9c8eff]">
                      <Icon size={19} />
                    </div>
                    <h3 className="text-lg font-semibold text-white group-hover:text-[#b4aaff]">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-300">{item.description}</p>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#9c8eff]">
                    Open module <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mt-12 flex flex-col justify-between gap-6 rounded-2xl border border-[#6d5dfc]/30 bg-[#141829] p-6 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <h2 className="text-xl font-semibold">Ready to run your channels inside NEXORA?</h2>
            <div className="flex flex-wrap gap-4 text-xs text-slate-300">
              <span>Browser-only PC &amp; Android PWA</span>
              <span>Owner-locked Admin &amp; Audit trail</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <InstallAppButton className="inline-flex items-center gap-2 rounded-xl bg-[#6d5dfc] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5c4cf0]" />
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#0b0d14] transition hover:bg-slate-200"
            >
              Sign up <ArrowRight size={16} />
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Sign in
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}







