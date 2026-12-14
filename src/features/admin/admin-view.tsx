'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { Activity, Flag, Lock, Plus, Trash2, Users } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Badge, PageHeader, StatCard } from '@/components/ui';
import { formatDate, formatDateTime } from '@/lib/utils';
import { isSupabaseConfigured } from '@/lib/supabase';
import type { Role } from '@/types/domain';

export function AdminView() {
  const user = useAppStore((s) => s.user);
  const platformUsers = useAppStore((s) => s.platformUsers);
  const featureFlags = useAppStore((s) => s.featureFlags);
  const platformRules = useAppStore((s) => s.platformRules);
  const auditLogs = useAppStore((s) => s.auditLogs);
  const toggleFeatureFlag = useAppStore((s) => s.toggleFeatureFlag);
  const setFeatureFlagRollout = useAppStore((s) => s.setFeatureFlagRollout);
  const addPlatformRule = useAppStore((s) => s.addPlatformRule);
  const deletePlatformRule = useAppStore((s) => s.deletePlatformRule);
  const setUserStatus = useAppStore((s) => s.setUserStatus);
  const setUserRole = useAppStore((s) => s.setUserRole);
  const logAudit = useAppStore((s) => s.logAudit);
  const [ruleTitle, setRuleTitle] = useState('');
  const [ruleBody, setRuleBody] = useState('');
  const [shieldStatus, setShieldStatus] = useState<'checking' | 'armed' | 'local'>('checking');
  useEffect(() => { fetch('/api/security/shield', { cache: 'no-store' }).then(r => setShieldStatus(r.ok ? 'armed' : 'local')).catch(() => setShieldStatus('local')); }, []);

  if (user?.role !== 'owner') {
    return (<div className="card mx-auto mt-10 max-w-md text-center !py-10"><div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">SAFE_ZONE Alert: Owner account & API routes are guarded by NEXORA Defense Shield middleware.</div>
        <Lock size={36} className="mx-auto text-danger" />
        <h1 className="mt-4 text-xl font-bold">Owner-only area</h1>
        <p className="mt-2 text-sm text-muted">The Admin Control Panel requires <code className="text-foreground">role === &apos;owner&apos;</code>. Sign in with the configured owner email to continue.</p>
      </div>
    );
  }

  const onAddRule = (e: FormEvent) => {
    e.preventDefault();
    if (!ruleTitle.trim()) return;
    addPlatformRule(ruleTitle.trim(), ruleBody.trim());
    logAudit(`Platform rule added: ${ruleTitle.trim()}`, 'platform_rules');
    setRuleTitle(''); setRuleBody('');
  };
  return (<div><div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">SAFE_ZONE Alert: Owner account & API routes are guarded by NEXORA Defense Shield middleware.</div>
      <PageHeader title="Admin Control Panel" subtitle="Owner-only operations: users, platform rules, feature flags and system health. Access is locked to role === 'owner' in UI, middleware and RLS." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Platform users" value={String(platformUsers.length)} hint="Demo roster (local mode)" accent />
        <StatCard label="Feature flags on" value={String(featureFlags.filter((f) => f.enabled).length)} hint={`of ${featureFlags.length} flags`} />
        <StatCard label="Audit events" value={String(auditLogs.length)} hint="Latest activity below" />
        <StatCard label="System health" value={isSupabaseConfigured ? 'Connected' : 'Local mode'} hint={`${isSupabaseConfigured ? 'Supabase Auth + DB live' : 'Add Supabase keys in .env.local'} · Shield: ${shieldStatus}`} />
      </div>
      <section className="card mt-6">
        <h2 className="flex items-center gap-2 font-semibold"><Users size={18} className="text-accent" /> User management</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead><tr className="border-b border-line text-xs uppercase tracking-wide text-muted"><th className="py-2 pr-3">User</th><th className="py-2 pr-3">Role</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Joined</th><th className="py-2" /></tr></thead>
            <tbody>{platformUsers.map((u) => (
              <tr key={u.id} className="border-b border-line/60">
                <td className="py-2.5 pr-3"><span className="font-medium">{u.name}</span><span className="block text-xs text-muted">{u.email}</span></td>
                <td className="pr-3"><Badge tone={u.role}>{u.role}</Badge></td>
                <td className="pr-3"><Badge tone={u.status}>{u.status}</Badge></td>
                <td className="pr-3 text-muted">{formatDate(u.joinedAt)}</td>
                <td className="whitespace-nowrap">
                  {u.role !== 'owner' ? (<>
                    <button type="button" onClick={() => setUserRole(u.id, u.role === 'admin' ? 'creator' : 'admin')} className="btn-secondary mr-1.5 !px-2.5 !py-1 !text-xs">{u.role === 'admin' ? 'Make creator' : 'Make admin'}</button>
                    <button type="button" onClick={() => setUserStatus(u.id, u.status === 'active' ? 'suspended' : 'active')} className="btn-secondary !px-2.5 !py-1 !text-xs">{u.status === 'active' ? 'Suspend' : 'Reactivate'}</button>
                  </>) : <span className="text-xs text-muted">Protected owner account</span>}
                </td>
              </tr>))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted">In production these actions write to <code className="text-foreground">profiles</code> and are permitted only when the JWT role is <code className="text-foreground">owner</code> (see <code className="text-foreground">supabase/schema.sql</code>). The owner account itself can never be demoted or suspended here.</p>
      </section>
      <section className="card mt-6">
        <h2 className="flex items-center gap-2 font-semibold"><Flag size={18} className="text-accent2" /> Feature flags</h2>
        <div className="mt-4 space-y-3">
          {featureFlags.map((flag) => (
            <div key={flag.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-surface px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{flag.name} <span className="text-xs text-muted">({flag.key})</span></p>
                <p className="text-xs text-muted">{flag.description}</p>
              </div>
              <label className="flex items-center gap-2 text-xs text-muted">Rollout
                <input type="range" min={0} max={100} value={flag.rollout} aria-label={`Rollout for ${flag.name}`} onChange={(e) => setFeatureFlagRollout(flag.id, Number(e.target.value))} className="w-28 accent-violet-500" />
                <span className="w-10 font-semibold text-foreground">{flag.rollout}%</span>
              </label>
              <button type="button" role="switch" aria-checked={flag.enabled} onClick={() => { toggleFeatureFlag(flag.id); logAudit(`Flag ${flag.enabled ? 'disabled' : 'enabled'}: ${flag.key}`, 'feature_flags'); }} className={`relative h-6 w-11 shrink-0 rounded-full transition ${flag.enabled ? 'bg-accent' : 'bg-line'}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${flag.enabled ? 'left-[22px]' : 'left-0.5'}`} />
              </button>
            </div>
          ))}
        </div>
      </section>


      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="font-semibold">Platform rules</h2>
          <form onSubmit={onAddRule} className="mt-4 space-y-2">
            <input value={ruleTitle} onChange={(e) => setRuleTitle(e.target.value)} className="input-field" placeholder="Rule title" aria-label="Rule title" />
            <textarea value={ruleBody} onChange={(e) => setRuleBody(e.target.value)} className="input-field" rows={2} placeholder="Rule body…" aria-label="Rule body" />
            <button type="submit" className="btn-primary"><Plus size={15} /> Add rule</button>
          </form>
          <div className="mt-4 space-y-2">
            {platformRules.map((rule) => (
              <div key={rule.id} className="flex items-start justify-between gap-3 rounded-xl bg-surface px-3.5 py-2.5">
                <div><p className="text-sm font-medium">{rule.title}</p><p className="text-xs text-muted">{rule.body}</p></div>
                <button type="button" onClick={() => deletePlatformRule(rule.id)} aria-label={`Delete rule ${rule.title}`} className="text-muted hover:text-red-300"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </section>
        <section className="card">
          <h2 className="flex items-center gap-2 font-semibold"><Activity size={18} className="text-accent" /> System health &amp; recent activity</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li className="flex justify-between rounded-xl bg-surface px-3.5 py-2.5"><span>Database</span><Badge tone={isSupabaseConfigured ? 'active' : 'warning'}>{isSupabaseConfigured ? 'Supabase live' : 'Local demo'}</Badge></li>
            <li className="flex justify-between rounded-xl bg-surface px-3.5 py-2.5"><span>Auth</span><Badge tone="active">Email + password</Badge></li>
            <li className="flex justify-between rounded-xl bg-surface px-3.5 py-2.5"><span>PWA / offline</span><Badge tone="active">Service worker on</Badge></li>
            <li className="flex justify-between rounded-xl bg-surface px-3.5 py-2.5"><span>Deployment target</span><span className="text-xs text-muted">Cloudflare Pages / Workers</span></li>
          </ul>
          <div className="mt-4 max-h-56 space-y-1.5 overflow-y-auto pr-1">
            {auditLogs.slice(0, 12).map((log) => (
              <p key={log.id} className="flex items-center gap-2 rounded-lg bg-surface px-3 py-1.5 text-xs"><Badge tone={log.severity}>{log.severity}</Badge><span className="truncate">{log.action}</span><span className="ml-auto shrink-0 text-muted">{formatDateTime(log.timestamp)}</span></p>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
