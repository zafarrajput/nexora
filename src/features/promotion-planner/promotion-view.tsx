'use client';
import { useMemo, useState, type FormEvent } from 'react';
import { CalendarRange, Megaphone, Plus, Trash2, Wallet } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Badge, EmptyState, PageHeader, ProgressBar, StatCard } from '@/components/ui';
import { formatDate, money, todayISO } from '@/lib/utils';
import type { PromotionChannel, PromotionStatus } from '@/types/domain';

const CHANNELS: PromotionChannel[] = ['youtube', 'tiktok', 'instagram', 'twitter', 'newsletter', 'paid-ads'];
const STATUSES: PromotionStatus[] = ['planned', 'active', 'paused', 'completed'];

export function PromotionView() {
  const promotions = useAppStore((s) => s.promotions);
  const featureFlags = useAppStore((s) => s.featureFlags);
  const addPromotion = useAppStore((s) => s.addPromotion);
  const updatePromotion = useAppStore((s) => s.updatePromotion);
  const deletePromotion = useAppStore((s) => s.deletePromotion);
  const logAudit = useAppStore((s) => s.logAudit);

  const paidPromotionsEnabled = useMemo(() => {
    const flag = featureFlags.find((f) => f.key === 'paid-promotions');
    return flag ? flag.enabled : true;
  }, [featureFlags]);

  const [name, setName] = useState('');
  const [channel, setChannel] = useState<PromotionChannel>('youtube');
  const [budget, setBudget] = useState('100');
  const [startDate, setStartDate] = useState(todayISO());
  const [endDate, setEndDate] = useState(todayISO());
  const [notes, setNotes] = useState('');
  const [guardMessage, setGuardMessage] = useState('');
  const [promoBrief, setPromoBrief] = useState('');

  const totals = useMemo(() => promotions.reduce(
    (acc, p) => ({ budget: acc.budget + p.budget, spent: acc.spent + p.spent }),
    { budget: 0, spent: 0 },
  ), [promotions]);
  const activeCount = promotions.filter((p) => p.status === 'active').length;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const numericBudget = Math.max(0, Number(budget) || 0);
    if (channel === 'paid-ads' && !paidPromotionsEnabled) {
      setGuardMessage('Paid promotions are currently disabled by feature flag.');
      return;
    }
    setGuardMessage('');
    addPromotion({
      campaignName: name.trim(),
      channel,
      budget: numericBudget,
      spent: 0,
      startDate,
      endDate,
      status: 'planned',
      notes: notes.trim(),
    });
    logAudit(`Campaign scheduled: ${name.trim()}`, 'promotions');
    fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:'2-line funnel tip for '+name.trim()+' on '+channel})}).then(r=>r.ok?r.json():null).then(d=>setPromoBrief(String(d?.reply||d?.text||'Lead with 3s hook, retarget 50% viewers, cap CPA.').slice(0,260))).catch(()=>setPromoBrief('Lead with 3s hook, retarget 50% viewers, cap CPA.'));
    setName('');
    setNotes('');
  };

  return (
    <div>
      <PageHeader
        title="Promotion Planner"
        subtitle="Schedule organic and paid campaigns, plan channels, and pace spend against budget before money is on the line."
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total budget planned" value={money(totals.budget)} hint="Across all campaigns" accent />
        <StatCard
          label="Spent so far"
          value={money(totals.spent)}
          hint={totals.budget ? `${Math.round((totals.spent / totals.budget) * 100)}% of planned budget` : 'No spend recorded yet'}
        />
        {promoBrief && <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-3 text-xs text-slate-200"><span className="font-semibold text-accent">Funnel brief:</span> {promoBrief}</div>}
      <StatCard label="Active campaigns" value={String(activeCount)} hint="Running right now" />
      </div>

      <form onSubmit={onSubmit} className="card mt-6 grid gap-3 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="label" htmlFor="pr-name">Campaign name</label>
          <input
            id="pr-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field"
            placeholder="e.g. Launch: flagship video -> Shorts funnel"
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="pr-channel">Channel</label>
          <select
            id="pr-channel"
            value={channel}
            onChange={(e) => setChannel(e.target.value as PromotionChannel)}
            className="input-field"
          >
            {CHANNELS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="pr-budget">Budget (USD)</label>
          <input
            id="pr-budget"
            type="number"
            min={0}
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="input-field"
          />
        </div>
        <div>
          <label className="label" htmlFor="pr-start">Start date</label>
          <input id="pr-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="input-field" />
        </div>
        <div>
          <label className="label" htmlFor="pr-end">End date</label>
          <input id="pr-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="input-field" />
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="pr-notes">Playbook notes</label>
          <textarea
            id="pr-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="input-field"
            rows={2}
            placeholder="Posting times, hooks to test, success metric..."
          />
        </div>
        {guardMessage && (
          <p className="md:col-span-2 text-xs text-red-300" role="alert">{guardMessage}</p>
        )}
        <button type="submit" className="btn-primary md:col-span-2"><Plus size={16} /> Schedule campaign</button>
      </form>

      {promotions.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No campaigns scheduled"
            body="Plan your first organic push (free) or paid test above. NEXORA tracks budget pacing so a campaign never silently overspends."
          />
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {promotions.map((promo) => {
            const pct = promo.budget ? Math.min(100, Math.round((promo.spent / promo.budget) * 100)) : 0;
            return (
              <article key={promo.id} className="card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="flex items-center gap-2 font-semibold">
                      <Megaphone size={17} className="text-accent" /> {promo.campaignName}
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                      <CalendarRange size={13} /> {formatDate(promo.startDate)} &rarr; {formatDate(promo.endDate)} · {promo.channel}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={promo.status}>{promo.status}</Badge>
                    <button
                      type="button"
                      onClick={() => {
                        deletePromotion(promo.id);
                        logAudit(`Campaign removed: ${promo.campaignName}`, 'promotions');
                      }}
                      aria-label={`Delete ${promo.campaignName}`}
                      className="text-muted hover:text-red-300"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
                {promo.notes && <p className="mt-2 text-sm text-muted">{promo.notes}</p>}
                <div className="mt-4 flex items-center gap-3">
                  <Wallet size={16} className="shrink-0 text-muted" />
                  <div className="flex-1"><ProgressBar value={pct} tone={pct >= 90 ? 'bg-danger' : 'bg-accent'} /></div>
                  <span className="text-sm text-muted">{money(promo.spent)} of {money(promo.budget)}</span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <label className="text-xs text-muted" htmlFor={`spend-${promo.id}`}>Record spend ($)</label>
                  <input
                    id={`spend-${promo.id}`}
                    type="number"
                    min={0}
                    defaultValue={promo.spent}
                    onBlur={(e) => {
                      const nextSpent = Math.max(0, Number(e.target.value) || 0);
                      updatePromotion(promo.id, { spent: nextSpent });
                      logAudit(`Updated spend on ${promo.campaignName}: $${nextSpent}`, 'promotions');
                    }}
                    className="input-field !w-28 !py-1.5"
                  />
                  {STATUSES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        updatePromotion(promo.id, { status: s });
                        logAudit(`Campaign ${promo.campaignName} -> ${s}`, 'promotions');
                      }}
                      className={promo.status === s ? 'btn-primary !px-2.5 !py-1 !text-xs' : 'btn-secondary !px-2.5 !py-1 !text-xs'}
                    >
                      {s}
                    </button>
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


