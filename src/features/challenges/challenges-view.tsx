'use client';
import { useState, type FormEvent } from 'react';
import { CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Badge, EmptyState, PageHeader, ProgressBar } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import type { ChallengeCategory, ChallengeSeverity, ChallengeStatus } from '@/types/domain';

const CATEGORIES: ChallengeCategory[] = ['retention', 'ctr', 'growth', 'monetization', 'workflow', 'other'];

export function ChallengesView() {
  const challenges = useAppStore((s) => s.challenges);
  const addChallenge = useAppStore((s) => s.addChallenge);
  const toggleStep = useAppStore((s) => s.toggleChallengeStep);
  const updateChallenge = useAppStore((s) => s.updateChallenge);
  const deleteChallenge = useAppStore((s) => s.deleteChallenge);
  const logAudit = useAppStore((s) => s.logAudit);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ChallengeCategory>('growth');
  const [severity, setSeverity] = useState<ChallengeSeverity>('medium');
  const [diagLoading, setDiagLoading] = useState(false);
  const [diagMap, setDiagMap] = useState<Record<string, { note: string; source: string }>>({});

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addChallenge({ title: title.trim(), description: description.trim(), category, severity, status: 'diagnosing' });
    const key = title.trim().toLowerCase();
    setDiagLoading(true);
    fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Diagnose creator bottleneck in 2 short lines: ' + title.trim() + ' (' + category + ', ' + severity + ')' }) }).then(r => r.ok ? r.json() : null).then(d => { const txt = typeof d?.reply === 'string' ? d.reply : (typeof d?.text === 'string' ? d.text : 'Check 3s hook retention, thumbnail contrast, and upload cadence.'); setDiagMap(prev => ({ ...prev, [key]: { note: txt.slice(0, 320), source: d ? 'api/chat' : 'local-fallback' } })); }).catch(() => { setDiagMap(prev => ({ ...prev, [key]: { note: 'Check 3s hook retention, thumbnail contrast, and upload cadence.', source: 'local-fallback' } })); }).finally(() => setDiagLoading(false));
    logAudit(`Challenge created: ${title.trim()}`, 'challenges');
    setTitle(''); setDescription('');
  };
  return (
    <div>
      <PageHeader title="Challenge Solver" subtitle="Name the bottleneck, run the diagnosis steps, and close it with evidence - one measurable experiment at a time." />
      <form onSubmit={onSubmit} className="card mb-6 grid gap-3 md:grid-cols-[1fr_160px_140px_auto]">
        <div>
          <label className="label" htmlFor="ch-title">Bottleneck</label>
          <input id="ch-title" value={title} onChange={(e) => setTitle(e.target.value)} className="input-field" placeholder="e.g. CTR fell below 4% on the last 3 uploads" required />
        </div>
        <div>
          <label className="label" htmlFor="ch-cat">Category</label>
          <select id="ch-cat" value={category} onChange={(e) => setCategory(e.target.value as ChallengeCategory)} className="input-field">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="ch-sev">Severity</label>
          <select id="ch-sev" value={severity} onChange={(e) => setSeverity(e.target.value as ChallengeSeverity)} className="input-field">
            <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
          </select>
        </div>
        <div className="flex items-end"><button type="submit" className="btn-primary w-full md:w-auto"><Plus size={16} /> Diagnose</button></div>
        <div className="md:col-span-4">
          <label className="label" htmlFor="ch-desc">What you observe</label>
          <textarea id="ch-desc" value={description} onChange={(e) => setDescription(e.target.value)} className="input-field" rows={2} placeholder="Baseline numbers, when it started, what changed..." />
        </div>
      </form>

      {challenges.length === 0 ? (
        <EmptyState title="No challenges yet" body="Add your biggest bottleneck above. NEXORA generates a 4-step resolution workflow you can check off as you work." />
      ) : (
        <div className="space-y-4">
          {challenges.map((challenge) => {
            const doneSteps = challenge.steps.filter((s) => s.completed).length;
            const pct = challenge.steps.length ? Math.round((doneSteps / challenge.steps.length) * 100) : 0;
            return (
              <article key={challenge.id} className="card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-semibold">{challenge.title}</h2>
                    {challenge.description && <p className="mt-1 text-sm text-muted">{challenge.description}</p>}
                    <p className="mt-1.5 text-xs text-muted">Opened {formatDate(challenge.createdAt)} · {challenge.category}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={challenge.severity}>{challenge.severity}</Badge>
                    <Badge tone={challenge.status}>{challenge.status}</Badge>
                    <button type="button" onClick={() => deleteChallenge(challenge.id)} disabled={diagLoading} aria-label={`Delete ${challenge.title}`} className="text-muted hover:text-red-300"><Trash2 size={17} /></button>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex-1"><ProgressBar value={pct} /></div>
                  <span className="text-sm font-medium text-accent">{doneSteps}/{challenge.steps.length} steps</span>
                </div>
                {diagMap[challenge.title.trim().toLowerCase()] && (<div className="mt-3 rounded-xl border border-white/10 bg-black/40 p-3 text-xs text-slate-200"><span className="font-semibold text-accent">Diagnosis ({diagMap[challenge.title.trim().toLowerCase()].source}):</span> {diagMap[challenge.title.trim().toLowerCase()].note}</div>)}`n                <ol className="mt-4 space-y-2">
                  {challenge.steps.map((step, i) => (
                    <li key={step.id} className="flex items-center gap-2.5 text-sm">
                      <button type="button" aria-label={step.completed ? 'Mark step not done' : 'Mark step done'} onClick={() => toggleStep(challenge.id, step.id)} className="shrink-0 text-accent">
                        {step.completed ? <CheckCircle2 size={19} /> : <Circle size={19} className="text-muted" />}
                      </button>
                      <span className={step.completed ? 'text-muted line-through' : 'text-foreground'}>{i + 1}. {step.text}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-4 flex flex-wrap gap-2">
                  {(['open', 'diagnosing', 'resolved'] as ChallengeStatus[]).map((status) => (
                    <button key={status} type="button" onClick={() => updateChallenge(challenge.id, { status })} className={challenge.status === status ? 'btn-primary !py-1.5' : 'btn-secondary !py-1.5'}>{status}</button>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
