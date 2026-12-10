'use client';
import { McnSpotlightModal } from '@/components/mcn/McnSpotlightModal';
import { NexoraLogo } from '@/components/brand/NexoraLogo';
import { LanguageSwitcher, useI18n } from '@/i18n/provider';
import Link from 'next/link';
import { ArrowRight, BarChart3, Clapperboard, Megaphone, ShieldCheck, Swords, Target } from 'lucide-react';

const features = [
  { title: 'Command Dashboard', body: 'Daily workflow tasks, active goals and quick metrics in one calm workspace.', icon: Target, href: '/dashboard' },
  { title: 'Challenge Solver', body: 'Diagnose bottlenecks and work a step-by-step resolution plan until it is closed.', icon: Swords, href: '/challenges' },
  { title: 'Content Studio', body: 'Rule-based titles, hooks, scripts, thumbnail concepts and SEO checklists. No paid AI tokens.', icon: Clapperboard, href: '/content-studio' },
  { title: 'Growth Intelligence', body: 'Retention, CTR and SEO diagnostics with a prioritized fix list for every video.', icon: BarChart3, href: '/growth-intelligence' },
  { title: 'Promotion Planner', body: 'Organic and paid campaigns, channels and budget pacing in one scheduler.', icon: Megaphone, href: '/promotion-planner' },
  { title: 'Security Center', body: 'Audit logs, session rules and rate-limit signals - always visible, never hidden.', icon: ShieldCheck, href: '/security' }, { title: 'Creator Network & MCN Hub', body: 'Multi-channel roster, network CTR/retention roll-up, cross-channel guardrails & 2-4h strike escalation desk.', icon: ShieldCheck, href: '/mcn' },
];

export default function HomePage() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-background"><McnSpotlightModal />
      <header className="sticky top-0 z-20 border-b border-line bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
          <Link href="/" className="inline-flex items-center"><NexoraLogo size="lg" /></Link>
          <div className="flex items-center gap-3">
            <Link href="/mcn" className="rounded-lg border border-accent/40 bg-accent/15 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-accent/25">MCN Hub</Link><LanguageSwitcher />
            <Link href="/login" className="btn-secondary">{t('signIn')}</Link>
            <Link href="/signup" className="btn-primary">{t('getStarted')}</Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 md:px-6">
        <section className="py-16 text-center md:py-24">
          <span className="badge bg-accent/15 text-violet-200">{t('heroBadge')}</span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-tight md:text-6xl">{t('heroTitle')}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-muted md:text-lg">{t('heroBody')}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/signup" className="btn-primary inline-flex items-center gap-2">{t('createAccount')} <ArrowRight size={16} /></Link>
            <Link href="/dashboard" className="btn-secondary">{t('openDemo')}</Link>
          </div>
        </section>

        <section className="grid gap-4 pb-16 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <Link key={f.href} href={f.href} className="card group flex flex-col justify-between transition hover:border-accent/60">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent"><Icon size={20} /></div>
                  <h2 className="mt-4 text-lg font-semibold">{f.title}</h2>
                  <p className="mt-1.5 text-sm text-muted">{f.body}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-accent">{t('openModule')} <ArrowRight size={14} /></span>
              </Link>
            );
          })}
        </section>

        <section className="pb-16">
          <div className="rounded-2xl border border-line bg-panel p-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{t('suiteTitle')}</h2>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-accent">{t('suiteSub')}</p>
            <p className="mt-3 text-sm text-muted">{t('suiteBody')}</p>
            <div className="mt-4"><Link href="/studio" className="btn-primary inline-flex items-center gap-2">{t('launchSuite')} <ArrowRight size={16} /></Link></div>
          </div>
        </section>
      </main>
    </div>
  );
}
