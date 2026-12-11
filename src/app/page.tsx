import Link from 'next/link';
import { ArrowRight, CheckCircle2, Film, Layers, LineChart, Megaphone, ShieldCheck, Sparkles } from 'lucide-react';
import InstallAppButton from '@/components/InstallAppButton';

const FEATURES = [
  {
    icon: Layers,
    title: 'MCN Command Hub',
    desc: 'Dastaan-e-Fatah (@DastaanEFatah) aur V Toon Cartoons (@VToonCartoons) ka live CTR, retention aur 2x/day schedule aik jagah.',
  },
  {
    icon: Sparkles,
    title: 'Bilingual Content Studio',
    desc: 'English + Urdu hooks, 19:00 aur 20:30 PKT publishing slots, aur fast episode planning.',
  },
  {
    icon: LineChart,
    title: 'Growth Intelligence',
    desc: 'Retention aur CTR bottlenecks diagnose karein aur measurable experiments track karein.',
  },
  {
    icon: Film,
    title: 'NEXORA Post-Suite',
    desc: 'Pacing presets, trending music modes, LUT toggles, aur quick sound-check workflow.',
  },
  {
    icon: Megaphone,
    title: 'Promotion Planner',
    desc: 'Organic aur paid campaigns ka budget pacing aur spend guardrails.',
  },
  {
    icon: ShieldCheck,
    title: 'Defense Shield & Admin',
    desc: 'Owner-locked controls, audit logs, aur serverless-safe security status.',
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">NEXORA Platform</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
              Creator &amp; MCN Growth System
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted">
              Pehle andar ka kaam dekhein — workflow, MCN channels, post-suite aur growth tools — us ke baad account banayein ya app install karein.
            </p>
          </div>
          <div className="flex flex-wrap items-start gap-3">
            <InstallAppButton />
            <Link href="/dashboard" className="btn-secondary">
              Open Command Center <ArrowRight size={16} />
            </Link>
          </div>
        </header>

        <section className="mt-10" aria-label="Platform features">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Core Features</h2>
            <span className="badge bg-accent/15 text-violet-200">Live Preview</span>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <article key={f.title} className="card">
                  <Icon size={20} className="text-accent" />
                  <h3 className="mt-3 font-semibold">{f.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{f.desc}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="card mt-12 flex flex-col items-start justify-between gap-6 border-accent/40 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold">Ready to run your channels inside NEXORA?</h2>
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
              <li className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-success" /> Browser-only PC &amp; Android PWA</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-success" /> Owner-locked Admin &amp; Audit trail</li>
            </ul>
          </div>
          <div className="flex shrink-0 flex-wrap items-start gap-3">
            <InstallAppButton />
            <Link href="/signup" className="btn-primary">
              Sign up <ArrowRight size={16} />
            </Link>
            <Link href="/login" className="btn-secondary">
              Sign in
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
