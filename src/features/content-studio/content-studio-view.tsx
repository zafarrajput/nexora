'use client';
import { useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, Circle, Lightbulb, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Badge, EmptyState, PageHeader, ProgressBar } from '@/components/ui';
import { scorePost, scoreTitle, suggestHooks, suggestTitles } from '@/features/content-studio/engine';
import { formatDate } from '@/lib/utils';
import type { ContentStatus } from '@/types/domain';

const STATUSES: ContentStatus[] = ['idea', 'draft', 'ready', 'published'];

export function ContentStudioView() {
  const posts = useAppStore((s) => s.contentPosts);
  const addPost = useAppStore((s) => s.addContentPost);
  const updatePost = useAppStore((s) => s.updateContentPost);
  const deletePost = useAppStore((s) => s.deleteContentPost);
  const logAudit = useAppStore((s) => s.logAudit);

  const [topic, setTopic] = useState('');
  const [title, setTitle] = useState('');
  const [hook, setHook] = useState('');
  const [script, setScript] = useState('');
  const [thumbnailConcept, setThumbnailConcept] = useState('');
  const [seoKeywords, setSeoKeywords] = useState('');
  const [status, setStatus] = useState<ContentStatus>('idea');

  const live = useMemo(
    () => scorePost({ title, hook, script, thumbnailConcept, seoKeywords }),
    [title, hook, script, thumbnailConcept, seoKeywords],
  );
  const titleCheck = useMemo(() => scoreTitle(title), [title]);
  const titles = useMemo(() => suggestTitles(topic || title), [topic, title]);
  const hooks = useMemo(() => suggestHooks(topic || title), [topic, title]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addPost({ title: title.trim(), hook: hook.trim(), script: script.trim(), thumbnailConcept: thumbnailConcept.trim(), seoKeywords: seoKeywords.trim(), ctrScore: live.score, status });
    logAudit(`Content planned: ${title.trim()}`, 'content_posts');
    setTitle(''); setHook(''); setScript(''); setThumbnailConcept(''); setSeoKeywords(''); setStatus('idea');
  };

  return (
    <div>
      <PageHeader title="Content Studio" subtitle="Plan titles, hooks, scripts, thumbnail concepts and SEO metadata. Scored by transparent rules — deterministic, with zero paid AI token burn." />
      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={onSubmit} className="card space-y-4 lg:col-span-3">
          <div>
            <label className="label" htmlFor="cs-topic">Topic (drives suggestions)</label>
            <input id="cs-topic" value={topic} onChange={(e) => setTopic(e.target.value)} className="input-field" placeholder="e.g. fixing video retention" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-surface p-3">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted"><Lightbulb size={14} className="text-warning" /> Title ideas — click to use</p>
              <div className="space-y-1.5">
                {titles.map((t) => (
                  <button key={t} type="button" onClick={() => setTitle(t)} className="block w-full rounded-lg bg-surface2 px-2.5 py-1.5 text-left text-[13px] text-foreground transition hover:ring-1 hover:ring-accent">{t}</button>
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-surface p-3">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted"><Sparkles size={14} className="text-accent2" /> Hook ideas — click to use</p>
              <div className="space-y-1.5">
                {hooks.map((h) => (
                  <button key={h} type="button" onClick={() => setHook(h)} className="block w-full rounded-lg bg-surface2 px-2.5 py-1.5 text-left text-[13px] text-foreground transition hover:ring-1 hover:ring-accent">{h}</button>
                ))}
              </div>
            </div>
          </div>
          <div>
            <label className="label" htmlFor="cs-title">Title</label>
            <input id="cs-title" value={title} onChange={(e) => setTitle(e.target.value)} className="input-field" placeholder="Your working title" required />
            <p className="mt-1 text-xs text-muted">Title score: <span className="font-semibold text-accent">{titleCheck.score}/100</span> · {title.length} characters</p>
          </div>
          <div>
            <label className="label" htmlFor="cs-hook">Hook (first 5 seconds)</label>
            <textarea id="cs-hook" value={hook} onChange={(e) => setHook(e.target.value)} className="input-field" rows={2} placeholder="State the concrete payoff immediately…" />
          </div>
          <div>
            <label className="label" htmlFor="cs-script">Script outline</label>
            <textarea id="cs-script" value={script} onChange={(e) => setScript(e.target.value)} className="input-field" rows={4} placeholder="Hook → Promise → Segments (one idea each) → Payoff → CTA" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="cs-thumb">Thumbnail concept</label>
              <textarea id="cs-thumb" value={thumbnailConcept} onChange={(e) => setThumbnailConcept(e.target.value)} className="input-field" rows={2} placeholder="Face + bold number, max 3 words…" />
            </div>
            <div>
              <label className="label" htmlFor="cs-seo">SEO keywords (comma-separated)</label>
              <textarea id="cs-seo" value={seoKeywords} onChange={(e) => setSeoKeywords(e.target.value)} className="input-field" rows={2} placeholder="creator growth, video ideas, youtube tips" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <select value={status} onChange={(e) => setStatus(e.target.value as ContentStatus)} className="input-field !w-40" aria-label="Status">
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button type="submit" className="btn-primary flex-1"><Plus size={16} /> Save to studio</button>
          </div>
        </form>
        <aside className="card h-fit lg:col-span-2 lg:sticky lg:top-24">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">CTR readiness score</p>
          <p className="mt-1 text-4xl font-bold text-accent">{live.score}<span className="text-lg text-muted">/100</span></p>
          <div className="mt-3"><ProgressBar value={live.score} /></div>
          <ul className="mt-4 space-y-2.5">
            {live.checks.map((check) => (
              <li key={check.label} className="flex gap-2 text-sm">
                {check.passed ? <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-success" /> : <Circle size={17} className="mt-0.5 shrink-0 text-warning" />}
                <span><span className="font-medium text-foreground">{check.label}</span>{!check.passed && <span className="block text-xs text-muted">{check.tip}</span>}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>


      <h2 className="mb-4 mt-10 text-lg font-semibold">Your content pipeline</h2>
      {posts.length === 0 ? (
        <EmptyState title="No content planned yet" body="Use the planner above — suggestions appear instantly from your topic, and every piece is scored before you film." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {posts.map((post) => (
            <article key={post.id} className="card">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold">{post.title}</h3>
                <button type="button" onClick={() => deletePost(post.id)} aria-label={`Delete ${post.title}`} className="shrink-0 text-muted hover:text-red-300"><Trash2 size={17} /></button>
              </div>
              {post.hook && <p className="mt-1.5 text-sm text-muted">“{post.hook}”</p>}
              <div className="mt-3 flex items-center gap-2">
                <Badge tone={post.status}>{post.status}</Badge>
                <span className="text-xs font-semibold text-accent">Score {post.ctrScore}</span>
                <span className="text-xs text-muted">{formatDate(post.createdAt)}</span>
              </div>
              <div className="mt-3"><ProgressBar value={post.ctrScore} /></div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {STATUSES.map((s) => (
                  <button key={s} type="button" onClick={() => updatePost(post.id, { status: s })} className={post.status === s ? 'btn-primary !px-2.5 !py-1 !text-xs' : 'btn-secondary !px-2.5 !py-1 !text-xs'}>{s}</button>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
