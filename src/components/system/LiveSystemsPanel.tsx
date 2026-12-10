'use client';
import { useI18n } from '@/i18n/provider';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Brain, Shield, ShieldAlert, Network, Sparkles, Activity } from 'lucide-react';
import { BrainState, evolveBrain, readLocalBrain } from '@/lib/self-learning';
import { ShieldState, readShieldState, recoverFromSafeZone, reportSecuritySignal } from '@/lib/defense-shield';
export function LiveSystemsPanel() {
  const { t } = useI18n();
  const [brain, setBrain] = useState<BrainState | null>(null);
  const [shield, setShield] = useState<ShieldState | null>(null);
  useEffect(() => { setBrain(readLocalBrain()); setShield(readShieldState()); }, []);
  if (!brain || !shield) return null;
  const boostBrain = () => {
    const next = evolveBrain({ type: 'metric_log', route: window.location.pathname || '/dashboard', label: 'Live Telemetry Sync', ctr: 8.2, retention: 63.5, scoreDelta: 3, timestamp: Date.now() });
    setBrain(next);
  };
  return (
    <div className='space-y-4'>
      <div className='grid gap-4 lg:grid-cols-2'>
        <div className='rounded-2xl border border-line bg-panel p-5'>
          <div className='flex items-center justify-between gap-2'>
            <span className='inline-flex items-center gap-2 text-sm font-bold text-white'><Brain size={17} className='text-accent' /> Autonomous Self-Learning Brain</span>
            <span className='rounded-full bg-accent/15 px-3 py-0.5 text-xs font-semibold text-violet-200'>Score {brain.intelligenceScore}/100 - v{brain.version}</span>
          </div>
          <p className='mt-2 text-xs text-muted'>Signals: {brain.totalSignals} | Avg CTR: {brain.avgCtr}% | Avg Retention: {brain.avgRetention}%</p>
          <ul className='mt-3 space-y-1.5 text-xs text-slate-300'>
            {brain.learnedInsights.slice(-3).map((item, i) => <li key={i}>- {item}</li>)}
          </ul>
          <div className='mt-4 flex flex-wrap items-center gap-2'>
            <button type='button' onClick={boostBrain} className='btn-secondary inline-flex items-center gap-1.5 text-xs'><Sparkles size={13} /> Train Brain With Live Signal</button>
            <Link href='/mcn' className='inline-flex items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/15 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-accent/25'><Network size={13} /> Open MCN Hub</Link>
          </div>
        </div>
        <div className='rounded-2xl border border-line bg-panel p-5'>
          <div className='flex items-center justify-between gap-2'>
            <span className='inline-flex items-center gap-2 text-sm font-bold text-white'><Shield size={17} className='text-emerald-400' /> Defense Shield & Safe-Zone Failover</span>
            <span className={shield.mode === 'SAFE_ZONE' ? 'rounded-full bg-red-500/20 px-3 py-0.5 text-xs font-semibold text-red-300' : 'rounded-full bg-emerald-500/15 px-3 py-0.5 text-xs font-semibold text-emerald-300'}>{shield.mode}</span>
          </div>
          <p className='mt-2 text-xs text-muted'>Threat: {shield.threatLevel}/100 | Blocked: {shield.blockedAttacks} | Protected Users: {shield.protectedUsersCount}</p>
          {shield.safeZoneReason && <p className='mt-2 flex items-center gap-1.5 text-xs text-amber-300'><ShieldAlert size={14} /> {shield.safeZoneReason}</p>}
          {shield.events[0] && <p className='mt-2 flex items-center gap-1.5 text-[11px] text-slate-400'><Activity size={13} /> Latest: {shield.events[0].detail}</p>}
          <div className='mt-4 flex flex-wrap items-center gap-2'>
            <button type='button' onClick={() => setShield(reportSecuritySignal({ kind: 'account_anomaly', detail: 'Owner account intrusion attempt intercepted - Safe Zone engaged', mainAccountAttack: true }))} className='btn-secondary text-xs'>{t('safe_zone_drill', 'Trigger Safe-Zone Drill')}</button>
            {shield.mode === 'SAFE_ZONE' && <button type='button' onClick={() => setShield(recoverFromSafeZone())} className='btn-primary text-xs'>Restore Normal Mode</button>}
            <Link href='/security' className='rounded-xl border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/5'>Security Center</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
