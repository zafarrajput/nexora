'use client';

import React, { useState, useEffect } from 'react';
import ProCardCheckoutModal from '@/components/ProCardCheckoutModal';
import {
  Rocket,
  Bot,
  Database,
  Cpu,
  FolderKanban,
  Send,
  Newspaper,
  X,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import TeamUpdateMeetingCard from '@/components/TeamUpdateMeetingCard';
import LeadAutomationStudioCard from '@/components/LeadAutomationStudioCard';
import HermesSkillHubCard from '@/components/HermesSkillHubCard';
import ClaudePlaybookHubCard from '@/components/ClaudePlaybookHubCard';
import SellbirdAutopilotCard from '@/components/SellbirdAutopilotCard';
import CreatorHqEngineCard from '@/components/CreatorHqEngineCard';

interface StartServicesLauncherModalProps {
  role?: string | null;
  userEmail?: string | null;
  isPaidUser?: boolean;
  onUpgradeClick?: () => void;
  buttonLabel?: string;
}

type ServiceTab =
  | 'all'
  | 'agent'
  | 'leads'
  | 'hermes'
  | 'playbook'
  | 'sellbird'
  | 'hq';

const TABS: { id: ServiceTab; label: string; tag: string }[] = [
  { id: 'all', label: 'NEXORA All 6 Tools', tag: 'One Hub' },
  { id: 'agent', label: 'NEXORA AI Agent Studio', tag: 'Standups' },
  { id: 'leads', label: 'NEXORA Lead Engine', tag: 'Leads' },
  { id: 'hermes', label: 'NEXORA Hermes 89 Skills', tag: '$0 Cost' },
  { id: 'playbook', label: 'NEXORA 8-Track Playbook', tag: 'Workflows' },
  { id: 'sellbird', label: 'Business Outreach', tag: 'Outreach' },
  { id: 'hq', label: 'NEXORA Creator HQ', tag: 'Daily Brief' },
];

export default function StartServicesLauncherModal({
  role = 'owner',
  userEmail = 'zafarrajput@gmail.com',
  isPaidUser = false,
  onUpgradeClick,
  buttonLabel = 'Start NEXORA Tools - Self-Evolving AI',
}: StartServicesLauncherModalProps) {
  const [open, setOpen] = useState(false);
  const [proModalOpen, setProModalOpen] = useState(false);

  useEffect(() => {
    try {
      const last = Number(localStorage.getItem('nexora_last_harvest') || '0');
      if (Date.now() - last > 3600000) {
        localStorage.setItem('nexora_last_harvest', String(Date.now()));
        fetch('/api/brain/harvest').catch(() => {});
      }
    } catch {}
  }, []);
  const [activeTab, setActiveTab] = useState<ServiceTab>('all');

  const isOwner =
    role === 'owner' ||
    role === 'admin' ||
    (userEmail && userEmail.toLowerCase() === 'zafarrajput@gmail.com');

  return (
    <>
      <ProCardCheckoutModal open={proModalOpen} onClose={() => setProModalOpen(false)} defaultEmail={userEmail || ''} />
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
      >
        <Rocket size={16} />
        {buttonLabel}
        <ArrowUpRight size={15} />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="start-launcher-title"
        >
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0b0f1b] text-white shadow-2xl">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 bg-[#101526] px-5 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Rocket className="text-indigo-400" size={20} />
                  <h2 id="start-launcher-title" className="text-lg font-bold">
                    NEXORA Start Hub â€” Saari Services Ek Jagah
                  </h2>
                  {isOwner && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      <Sparkles size={11} /> NEXORA Owner Unlimited Free
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  NEXORA ke sab tools bina scroll ke yahin kholein â€” soft free trial pehle, heavy/bulk use ke liye NEXORA Pro.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close NEXORA Start Hub"
                className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {/* Quick Service Tabs */}
            <div className="flex flex-wrap gap-1.5 border-b border-slate-800 bg-[#0d1220] px-5 py-3">
              {TABS.map((t) => {
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <span>{t.label}</span>
                    <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] text-slate-200">
                      {t.tag}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Body */}
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {(activeTab === 'all' || activeTab === 'agent') && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                    NEXORA AI Agent Studio
                  </p>
                  <TeamUpdateMeetingCard />
                </div>
              )}
              {(activeTab === 'all' || activeTab === 'leads') && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                    NEXORA Lead &amp; Automation Engine
                  </p>
                  <LeadAutomationStudioCard
                    role={role === 'owner' ? 'owner' : role === 'user' ? 'user' : null}
                    userEmail={userEmail}
                    isPaidUser={isPaidUser}
                    onUpgradeClick={onUpgradeClick}
                  />
                </div>
              )}
              {(activeTab === 'all' || activeTab === 'hermes') && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                    NEXORA Hermes Autonomous Skill Hub
                  </p>
                  <HermesSkillHubCard
                    role={role === 'owner' ? 'owner' : role === 'user' ? 'user' : null}
                    userEmail={userEmail}
                    isPaidUser={isPaidUser}
                    onUpgradeClick={onUpgradeClick}
                  />
                </div>
              )}
              {(activeTab === 'all' || activeTab === 'playbook') && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-300">
                    NEXORA 8-Track Workflow Playbook
                  </p>
                  <ClaudePlaybookHubCard
                    role={role === 'owner' ? 'owner' : role === 'user' ? 'user' : null}
                    userEmail={userEmail}
                    isPaidUser={isPaidUser}
                    onUpgradeClick={onUpgradeClick}
                  />
                </div>
              )}
              {(activeTab === 'all' || activeTab === 'sellbird') && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                    NEXORA Business Outreach
                  </p>
                  <button
      type="button"
      onClick={() => window.open('/outreach', '_blank', 'noopener,noreferrer')}
      className="w-full rounded-xl bg-amber-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-400"
    >
      Open NEXORA Business Outreach in New Window
    </button>
                </div>
              )}
              {(activeTab === 'all' || activeTab === 'hq') && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-300">
                    NEXORA Daily Competitor &amp; Creator HQ
                  </p>
                  <CreatorHqEngineCard
                    role={role === 'owner' ? 'owner' : role === 'user' ? 'user' : null}
                    userEmail={userEmail}
                    isPaidUser={isPaidUser}
                    onUpgradeClick={onUpgradeClick}
                  />
                </div>
              )}
            </div>

            {/* Footer Quick Icons Summary */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#101526] px-5 py-3 text-[11px] text-slate-400">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1"><Bot size={12} /> NEXORA Agent</span>
                <span className="inline-flex items-center gap-1"><Database size={12} /> NEXORA Leads</span>
                <span className="inline-flex items-center gap-1"><Cpu size={12} /> NEXORA Hermes</span>
                <span className="inline-flex items-center gap-1"><FolderKanban size={12} /> NEXORA Playbook</span>
                <span className="inline-flex items-center gap-1"><Send size={12} /> Business Outreach</span>
                <span className="inline-flex items-center gap-1"><Newspaper size={12} /> NEXORA Creator HQ</span>
              </div>
              <span>NEXORA Zero-Friction Hub</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// pricing redirect wired for launcher: /pricing?from=launcher

