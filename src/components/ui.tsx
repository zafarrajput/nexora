'use client';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, hint, accent }: { label: string; value: string; hint?: string; accent?: boolean }) {
  return (
    <div className="card">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className={cn('mt-2 text-3xl font-bold', accent ? 'text-accent' : 'text-foreground')}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function ProgressBar({ value, tone = 'bg-accent' }: { value: number; tone?: string }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-line">
      <div className={cn('h-full rounded-full transition-all', tone)} style={{ width: `${clamped}%` }} />
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="card text-center">
      <p className="font-semibold text-foreground">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted">{body}</p>
    </div>
  );
}

const toneMap: Record<string, string> = {
  high: 'bg-red-500/15 text-red-300',
  medium: 'bg-amber-500/15 text-amber-300',
  low: 'bg-emerald-500/15 text-emerald-300',
  critical: 'bg-red-500/15 text-red-300',
  warning: 'bg-amber-500/15 text-amber-300',
  info: 'bg-sky-500/15 text-sky-300',
  active: 'bg-emerald-500/15 text-emerald-300',
  'in-progress': 'bg-accent/20 text-violet-200',
  diagnosing: 'bg-amber-500/15 text-amber-300',
  done: 'bg-emerald-500/15 text-emerald-300',
  completed: 'bg-emerald-500/15 text-emerald-300',
  resolved: 'bg-emerald-500/15 text-emerald-300',
  open: 'bg-red-500/15 text-red-300',
  todo: 'bg-white/10 text-muted',
  ready: 'bg-accent/20 text-violet-200',
  published: 'bg-emerald-500/15 text-emerald-300',
  draft: 'bg-white/10 text-muted',
  idea: 'bg-white/10 text-muted',
  planned: 'bg-white/10 text-muted',
  paused: 'bg-amber-500/15 text-amber-300',
  suspended: 'bg-red-500/15 text-red-300',
  owner: 'bg-accent text-white',
  creator: 'bg-sky-500/15 text-sky-300',
  admin: 'bg-amber-500/15 text-amber-300',
};

export function Badge({ children, tone }: { children: ReactNode; tone?: string }) {
  const key = String(children).toLowerCase();
  return <span className={cn('badge', toneMap[tone ?? key] ?? 'bg-white/10 text-muted')}>{children}</span>;
}

export function Button({ children, className = '', type = 'button', onClick, disabled }: { children: React.ReactNode; className?: string; type?: 'button' | 'submit' | 'reset'; onClick?: () => void; disabled?: boolean }) {
  return <button type={type} disabled={disabled} onClick={onClick} className={"inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition " + className}>{children}</button>;
}
