'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Brain, Network, ShieldAlert, Sparkles, X, CheckCircle2 } from 'lucide-react';
import { NexoraLogo } from '@/components/brand/NexoraLogo';
export function McnSpotlightModal() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const seen = window.sessionStorage.getItem('nexora_mcn_popup_closed');
    if (!seen) {
      const t = window.setTimeout(() => setOpen(true), 200);
      return () => window.clearTimeout(t);
    }
  }, []);
  const close = () => {
    setOpen(false);
    try { window.sessionStorage.setItem('nexora_mcn_popup_closed', '1'); } catch {}
  };
  if (!open) return null;
  return (
    <div className='fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-6 backdrop-blur-md sm:pt-12'>
      <div className='relative w-full max-w-3xl overflow-hidden rounded-3xl border border-accent/40 bg-[#0B0F17] p-6 shadow-2xl shadow-accent/20 sm:p-8'>
        <button onClick={close} aria-label='Close Popup' className='absolute right-4 top-4 rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10 hover:text-white'><X size={18} /></button>
        <div className='flex flex-wrap items-center gap-2.5'>
          <NexoraLogo size='md' />
          <span className='inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/15 px-3 py-1 text-xs font-semibold text-violet-200'><Sparkles size={13} /> NEXORA MCN HUB + SELF-LEARNING BRAIN + SAFE-ZONE</span>
        </div>
        <h2 className='mt-4 text-2xl font-bold tracking-tight text-white sm:text-4xl'>Creator Network Hub, 2-4h Strike Escalation & Autonomous Protection</h2>
        <p className='mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base'>Manage multi-platform channels, roll up CTR & retention, enforce cross-channel guardrails, generate strike/termination escalation dossiers, and run self-learning + Safe-Zone protection.</p>
        <div className='mt-5 grid gap-3 sm:grid-cols-3'>
          <div className='rounded-2xl border border-white/10 bg-white/[0.03] p-3.5'><div className='flex items-center gap-2 text-xs font-semibold text-violet-300'><Network size={15} /> MCN & Strike Desk</div><p className='mt-1 text-xs text-slate-400'>Channel roster, network CTR/retention roll-up & 2-4h escalation dossier.</p></div>
          <div className='rounded-2xl border border-white/10 bg-white/[0.03] p-3.5'><div className='flex items-center gap-2 text-xs font-semibold text-emerald-300'><Brain size={15} /> Self-Learning Brain</div><p className='mt-1 text-xs text-slate-400'>Auto-collects signals, tracks CTR/retention & evolves insights.</p></div>
          <div className='rounded-2xl border border-white/10 bg-white/[0.03] p-3.5'><div className='flex items-center gap-2 text-xs font-semibold text-amber-300'><ShieldAlert size={15} /> Safe-Zone Shield</div><p className='mt-1 text-xs text-slate-400'>Blocks malicious payloads & shifts owner/users into Safe Zone.</p></div>
        </div>
        <div className='mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5'>
          <div className='flex flex-wrap gap-2'>
            <Link href='/dashboard' onClick={close} className='rounded-xl border border-white/15 px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/5'>Dashboard</Link>
            <Link href='/security' onClick={close} className='rounded-xl border border-white/15 px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/5'>Security & Safe Zone</Link>
          </div>
          <Link href='/mcn' onClick={close} className='btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold'><CheckCircle2 size={15} /> Open MCN Hub <ArrowRight size={16} /></Link>
        </div>
      </div>
    </div>
  );
}

// pricing redirect wired for mcn: /pricing?from=mcn
