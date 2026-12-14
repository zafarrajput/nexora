'use client';
import { useEffect, useState } from 'react';
import { LiveSystemsPanel } from '@/components/system/LiveSystemsPanel';
import { Activity, Clock3, KeyRound, ShieldCheck, Siren } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Badge, EmptyState, PageHeader, StatCard } from '@/components/ui';
import { formatDateTime } from '@/lib/utils';
import { isSupabaseConfigured } from '@/lib/supabase';

const RULES = [
  { title: 'Rate limiting', body: 'Auth and write endpoints are rate-limited per IP and per user at the edge (Cloudflare) and in Supabase. Repeated failures trigger temporary lockout and an audit entry.' },
  { title: 'Session rules', body: 'Sessions expire after 7 days of inactivity and immediately on password change or owner sign-out. Tokens live in httpOnly cookies once Supabase is connected.' },
  { title: 'Owner lock', body: "Admin access requires role === 'owner'. Enforced in three layers: middleware guard, UI guard, and Postgres Row-Level Security. The owner identity comes from NEXT_PUBLIC_OWNER_EMAIL — never hardcoded credentials." },
  { title: 'Audit trail', body: 'Sign-ins, content changes, budget changes and admin actions are written to audit_logs with actor and timestamp. Logs are append-only for creators.' },
];

export function SecurityView() {
  const auditLogs = useAppStore((s) => s.auditLogs);
  const user = useAppStore((s) => s.user);
  const [liveBridge, setLiveBridge] = useState<'checking' | 'live' | 'local'>('checking');
  useEffect(() => { fetch('/api/mcn', { cache: 'no-store' }).then(r => setLiveBridge(r.ok ? 'live' : 'local')).catch(() => setLiveBridge('local')); }, []);
  const critical = auditLogs.filter((l) => l.severity === 'critical').length;
  const warnings = auditLogs.filter((l) => l.severity === 'warning').length;

  return (
    <div>
      <LiveSystemsPanel />
      <PageHeader title="Security Center" subtitle="Audit logs, session and access rules, and rate-limit protections — visible to you at all times, never buried." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Audit events" value={String(auditLogs.length)} hint="Retained in this workspace" accent />
        <StatCard label="Critical events" value={String(critical)} hint="Needs owner review" />
        <StatCard label="Warnings" value={String(warnings)} hint="Rate-limit or policy signals" />
        <StatCard label="Your role" value={user?.role ?? 'guest'} hint={isSupabaseConfigured ? 'Supabase connected' : 'Local demo mode · Bridge: {liveBridge}'} />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {RULES.map((rule) => (
          <article key={rule.title} className="card">
            <h2 className="flex items-center gap-2 font-semibold"><ShieldCheck size={18} className="text-accent" /> {rule.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{rule.body}</p>
          </article>
        ))}
      </div>

      <section className="card mt-6">
        <h2 className="flex items-center gap-2 font-semibold"><Activity size={18} className="text-accent2" /> Recent audit activity</h2>
        <div className="mt-4 space-y-2.5">
          {auditLogs.length === 0 && <EmptyState title="No activity recorded yet" body="Actions you take in NEXORA — sign-ins, plans, campaigns — will appear here with actor and timestamp." />}
          {auditLogs.slice(0, 30).map((log) => (
            <div key={log.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-surface px-3.5 py-2.5 text-sm">
              {log.severity === 'critical' ? <Siren size={16} className="text-danger" /> : log.severity === 'warning' ? <Clock3 size={16} className="text-warning" /> : <KeyRound size={16} className="text-accent2" />}
              <span className="font-medium">{log.action}</span>
              <span className="text-muted">· {log.resource}</span>
              <span className="text-muted">· {log.actor}</span>
              <span className="ml-auto flex items-center gap-2"><Badge tone={log.severity}>{log.severity}</Badge><span className="text-xs text-muted">{formatDateTime(log.timestamp)}</span></span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
