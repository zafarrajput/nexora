'use client';
import { useI18n } from '@/i18n/provider';
import { LiveSystemsPanel } from '@/components/system/LiveSystemsPanel';
import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Circle, Flame, Layers, Plus, Target, Trash2 } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Badge, PageHeader, ProgressBar, StatCard } from '@/components/ui';
import { formatDate, todayISO } from '@/lib/utils';
import type { TaskPriority } from '@/types/domain';

interface McnSummary {
  id: string;
  name: string;
  handle: string;
  ctr: number;
  retention: number;
}

const FALLBACK_ROSTER: McnSummary[] = [
  { id: 'dastaan', name: 'Dastaan-e-Fatah', handle: '@DastaanEFatah', ctr: 8.4, retention: 64.2 },
  { id: 'vtoon', name: 'V Toon Cartoons', handle: '@VToonCartoons', ctr: 7.9, retention: 61.5 },
];

export function DashboardView() {
  const { t } = useI18n();
  const tasks = useAppStore((s) => s.tasks);
  const goals = useAppStore((s) => s.goals);
  const contentPosts = useAppStore((s) => s.contentPosts);
  const challenges = useAppStore((s) => s.challenges);
  const addTask = useAppStore((s) => s.addTask);
  const updateTask = useAppStore((s) => s.updateTask);
  const deleteTask = useAppStore((s) => s.deleteTask);
  const updateGoal = useAppStore((s) => s.updateGoal);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState(todayISO());
  const [roster, setRoster] = useState<McnSummary[]>(FALLBACK_ROSTER);

  useEffect(() => {
    fetch(`/api/mcn?_t=${Date.now()}`, { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' } })
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.channels) && d.channels.length) setRoster(d.channels);
      })
      .catch(() => {});
  }, []);

  const doneCount = tasks.filter((t) => t.status === 'done').length;
  const activeGoals = goals.filter((g) => g.status === 'active');
  const openChallenges = challenges.filter((c) => c.status !== 'resolved');
  const publishReady = contentPosts.filter((p) => p.status === 'ready' || p.status === 'published').length;
  const completion = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;
  const dailyWorkflow = [
    { label: "Review yesterday's numbers", done: true },
    { label: 'Work the top-priority task', done: tasks.some((t) => t.status === 'in-progress') },
    { label: 'Publish 2 daily Shorts per channel (19:00 & 20:30 PKT)', done: contentPosts.length > 0 },
    { label: 'Log one lesson from today', done: doneCount > 0 },
  ];

  const onAddTask = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({ title: title.trim(), description: '', status: 'todo', priority, dueDate });
    setTitle('');
  };

  return (
    <div>
      <LiveSystemsPanel />
      <PageHeader
        title="Creator Command Center"
        subtitle="Your daily workflow, active goals and live MCN channel pulse - everything that needs attention today."
        action={<Link href="/content-studio" className="btn-primary"><Plus size={16} /> New content plan</Link>}
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        {roster.map((ch) => (
          <Link key={ch.id} href="/mcn" className="card flex items-center justify-between gap-3 !py-3.5 transition hover:border-accent/50">
            <div className="min-w-0">
              <p className="flex items-center gap-2 font-semibold text-foreground">
                <Layers size={15} className="text-accent" /> {ch.name}
                <span className="text-xs font-normal text-muted">{ch.handle}</span>
              </p>
              <p className="mt-1 text-xs text-muted">CTR <strong className="text-success">{ch.ctr}%</strong> · Retention <strong className="text-accent">{ch.retention}%</strong></p>
            </div>
            <span className="badge bg-success/15 text-success">Active</span>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Tasks completed" value={`${doneCount}/${tasks.length}`} hint={`${completion}% of today's workflow done`} accent />
        <StatCard label="Active goals" value={String(activeGoals.length)} hint={activeGoals[0] ? `Focus: ${activeGoals[0].title}` : 'Set a goal to focus growth'} />
        <StatCard label="Open challenges" value={String(openChallenges.length)} hint={openChallenges.length ? 'One bottleneck at a time' : 'No active bottlenecks'} />
        <StatCard label="Content ready" value={String(publishReady)} hint="Ready or published pieces" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="card lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{t('daily_tasks', 'Daily workflow tasks')}</h2>
            <span className="badge bg-accent/15 text-violet-200">{completion}% complete</span>
          </div>
          <div className="mt-3"><ProgressBar value={completion} /></div>
          <form onSubmit={onAddTask} className="mt-4 grid gap-2 sm:grid-cols-[1fr_130px_150px_auto]">
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="input-field" placeholder="Add today's most important task..." aria-label="Task title" />
            <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} className="input-field" aria-label="Priority">
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="input-field" aria-label="Due date" />
            <button type="submit" className="btn-primary">Add</button>
          </form>
          <ul className="mt-4 divide-y divide-line">
            {tasks.length === 0 && <li className="py-6 text-sm text-muted">No tasks yet. Add the one thing that moves growth today.</li>}
            {tasks.map((task) => (
              <li key={task.id} className="flex items-center gap-3 py-3">
                <button type="button" aria-label={task.status === 'done' ? 'Mark task not done' : 'Mark task done'} onClick={() => updateTask(task.id, { status: task.status === 'done' ? 'todo' : 'done' })} className="shrink-0 text-accent">
                  {task.status === 'done' ? <CheckCircle2 size={22} /> : <Circle size={22} className="text-muted" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm font-medium ${task.status === 'done' ? 'text-muted line-through' : 'text-foreground'}`}>{task.title}</p>
                  <p className="text-xs text-muted">Due {formatDate(task.dueDate)}</p>
                </div>
                <Badge tone={task.priority}>{task.priority}</Badge>
                <button type="button" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`} className="text-muted transition hover:text-red-300"><Trash2 size={17} /></button>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-6 lg:col-span-2">
          <div className="card">
            <h2 className="flex items-center gap-2 font-semibold"><Flame size={18} className="text-accent2" /> Today&apos;s workflow</h2>
            <ul className="mt-3 space-y-2.5">
              {dailyWorkflow.map((step) => (
                <li key={step.label} className="flex items-center gap-2.5 text-sm">
                  {step.done ? <CheckCircle2 size={17} className="shrink-0 text-success" /> : <Circle size={17} className="shrink-0 text-muted" />}
                  <span className={step.done ? 'text-muted line-through' : 'text-foreground'}>{step.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="card">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold"><Target size={18} className="text-accent" /> Active goals</h2>
              <Link href="/growth-intelligence" className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">Diagnose <ArrowRight size={15} /></Link>
            </div>
            <div className="mt-4 space-y-4">
              {activeGoals.length === 0 && <p className="text-sm text-muted">No active goals. Add one from Growth Intelligence.</p>}
              {activeGoals.slice(0, 3).map((goal) => (
                <div key={goal.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate text-sm font-medium">{goal.title}</p>
                    <span className="text-sm font-semibold text-accent">{goal.progress}%</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex-1"><ProgressBar value={goal.progress} /></div>
                    <input type="range" min={0} max={100} value={goal.progress} aria-label={`Progress for ${goal.title}`} onChange={(e) => updateGoal(goal.id, { progress: Number(e.target.value) })} className="w-20 accent-violet-500" />
                  </div>
                  <p className="mt-1 text-xs text-muted">Target {formatDate(goal.targetDate)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
