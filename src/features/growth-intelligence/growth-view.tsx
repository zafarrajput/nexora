'use client';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowRight, BarChart3, Gauge, Search, MousePointerClick, Timer } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Badge, PageHeader, ProgressBar, StatCard } from '@/components/ui';
import { diagnose, SAMPLE_VIDEOS, type VideoMetrics } from '@/features/growth-intelligence/diagnostics';
import { formatDate, todayISO } from '@/lib/utils';

interface McnChannel {
  id: string;
  name: string;
  handle: string;
  ctr: number;
  retention: number;
}

const LIVE_PRESETS: Array<{ label: string; metrics: VideoMetrics }> = [
  {
    label: 'Dastaan-e-Fatah',
    metrics: { ...SAMPLE_VIDEOS[0], title: 'Dastaan-e-Fatah — Historical Shorts Pack', ctr: 8.4, retention30s: 64.2, avgViewDuration: 64.2 },
  },
  {
    label: 'V Toon Cartoons',
    metrics: { ...SAMPLE_VIDEOS[0], title: 'V Toon Cartoons — 3D Comedy Shorts', ctr: 7.9, retention30s: 61.5, avgViewDuration: 61.5 },
  },
];

export function GrowthView() {
  const goals = useAppStore((s) => s.goals);
  const addGoal = useAppStore((s) => s.addGoal);
  const deleteGoal = useAppStore((s) => s.deleteGoal);
  const updateGoal = useAppStore((s) => s.updateGoal);
  const logAudit = useAppStore((s) => s.logAudit);
  const [metrics, setMetrics] = useState<VideoMetrics>({ ...LIVE_PRESETS[0].metrics });
  const [liveChannels, setLiveChannels] = useState<McnChannel[]>([]);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDate, setGoalDate] = useState(todayISO());

  useEffect(() => {
    fetch(`/api/mcn?_t=${Date.now()}`, { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' } })
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.channels) && d.channels.length) setLiveChannels(d.channels);
      })
      .catch(() => {});
  }, []);

  const result = useMemo(() => diagnose(metrics), [metrics]);
  const num = (key: keyof VideoMetrics) => ({
    value: metrics[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setMetrics((m) => ({ ...m, [key]: Number(e.target.value) })),
  });

  const applyChannel = (ch: McnChannel) => {
    setMetrics((m) => ({
      ...m,
      title: `${ch.name} (${ch.handle}) — Daily 2-Video Benchmark`,
      ctr: ch.ctr,
      retention30s: ch.retention,
      avgViewDuration: ch.retention,
    }));
  };

  const onAddGoal = (e: FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    addGoal({ title: goalTitle.trim(), description: '', targetDate: goalDate, progress: 0, status: 'active' });
    logAudit(`Goal created: ${goalTitle.trim()}`, 'goals');
    setGoalTitle('');
  };

  return (
    <div>
      <PageHeader title="Growth Intelligence" subtitle="Live MCN channel benchmarks + video diagnostics ranked by impact." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="CTR" value={`${metrics.ctr}%`} hint="Target: 6-10%+" accent />
        <StatCard label="Retention at 30s" value={`${metrics.retention30s}%`} hint="Target: 65%+" />
        <StatCard label="Avg. view duration" value={`${metrics.avgViewDuration}%`} hint="Of total runtime" />
        <StatCard label="SEO score" value={`${metrics.seoScore}/100`} hint={`${metrics.impressions.toLocaleString()} impressions`} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="card space-y-4 lg:col-span-2">
          <h2 className="flex items-center gap-2 font-semibold"><Gauge size={18} className="text-accent" /> Video metrics</h2>
          <div className="flex flex-wrap gap-1.5">
            {(liveChannels.length ? liveChannels : LIVE_PRESETS.map((p, i) => ({ id: String(i), name: p.label, handle: '', ctr: p.metrics.ctr, retention: p.metrics.retention30s }))).map((ch) => (
              <button key={ch.id || ch.name} type="button" onClick={() => applyChannel(ch)} className="btn-secondary !px-2.5 !py-1.5 !text-xs">
                {ch.name}
              </button>
            ))}
            {SAMPLE_VIDEOS.map((v, i) => (
              <button key={v.title} type="button" onClick={() => setMetrics({ ...v })} className={metrics.title === v.title ? 'btn-primary !px-2.5 !py-1.5 !text-xs' : 'btn-secondary !px-2.5 !py-1.5 !text-xs'}>
                Sample {i + 1}
              </button>
            ))}
          </div>
          <div>
            <label className="label" htmlFor="gi-title">Video title</label>
            <input id="gi-title" value={metrics.title} onChange={(e) => setMetrics((m) => ({ ...m, title: e.target.value }))} className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="gi-ctr">CTR %</label><input id="gi-ctr" type="number" step="0.1" min={0} max={100} {...num('ctr')} className="input-field" /></div>
            <div><label className="label" htmlFor="gi-ret">Retention 30s %</label><input id="gi-ret" type="number" min={0} max={100} {...num('retention30s')} className="input-field" /></div>
            <div><label className="label" htmlFor="gi-avd">Avg. view %</label><input id="gi-avd" type="number" min={0} max={100} {...num('avgViewDuration')} className="input-field" /></div>
            <div><label className="label" htmlFor="gi-imp">Impressions</label><input id="gi-imp" type="number" min={0} {...num('impressions')} className="input-field" /></div>
          </div>
          <div>
            <label className="label" htmlFor="gi-seo">SEO score (0-100)</label>
            <input id="gi-seo" type="number" min={0} max={100} {...num('seoScore')} className="input-field" />
          </div>
          <div className="rounded-xl bg-surface p-3">
            <p className="flex items-center justify-between text-sm"><span className="text-muted">Overall growth health</span><span className="font-bold text-accent">{result.score}/100</span></p>
            <div className="mt-2"><ProgressBar value={result.score} /></div>
          </div>
        </section>
        <section className="lg:col-span-3">
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><BarChart3 size={18} className="text-accent2" /> Prioritized fix list</h2>
          <div className="space-y-3">
            {result.recommendations.map((rec) => (
              <article key={`${rec.area}-${rec.title}`} className="card !py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={rec.priority}>{rec.priority} priority</Badge>
                  <span className="badge bg-accent/15 text-violet-200">{rec.area === 'CTR' ? <MousePointerClick size={12} className="mr-1" /> : rec.area === 'Retention' ? <Timer size={12} className="mr-1" /> : rec.area === 'SEO' ? <Search size={12} className="mr-1" /> : <ArrowRight size={12} className="mr-1" />}{rec.area}</span>
                </div>
                <h3 className="mt-2 font-semibold">{rec.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{rec.detail}</p>
                <p className="mt-2 text-xs font-medium text-success">Impact: {rec.impact}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="card mt-8">
        <h2 className="font-semibold">Goals</h2>
        <form onSubmit={onAddGoal} className="mt-4 grid gap-2 sm:grid-cols-[1fr_170px_auto]">
          <input value={goalTitle} onChange={(e) => setGoalTitle(e.target.value)} className="input-field" placeholder="e.g. 1M views & 100k subscribers" aria-label="Goal title" />
          <input type="date" value={goalDate} onChange={(e) => setGoalDate(e.target.value)} className="input-field" aria-label="Target date" />
          <button type="submit" className="btn-primary">Add goal</button>
        </form>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {goals.length === 0 && <p className="text-sm text-muted">No goals yet - set the one outcome that matters most this quarter.</p>}
          {goals.map((goal) => (
            <div key={goal.id} className="rounded-xl bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium">{goal.title}</p>
                <div className="flex items-center gap-2"><Badge tone={goal.status}>{goal.status}</Badge>
                  <button type="button" onClick={() => deleteGoal(goal.id)} className="text-xs text-muted hover:text-red-300">Delete</button></div>
              </div>
              <p className="mt-1 text-xs text-muted">Target {formatDate(goal.targetDate)}</p>
              <div className="mt-2.5 flex items-center gap-2">
                <div className="flex-1"><ProgressBar value={goal.progress} /></div>
                <span className="text-sm font-semibold text-accent">{goal.progress}%</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(['active', 'paused', 'completed'] as const).map((s) => (
                  <button key={s} type="button" onClick={() => updateGoal(goal.id, { status: s })} className={goal.status === s ? 'btn-primary !px-2.5 !py-1 !text-xs' : 'btn-secondary !px-2.5 !py-1 !text-xs'}>{s}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
