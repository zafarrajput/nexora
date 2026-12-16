'use client';

import React, { useState } from 'react';
import {
  Bot,
  Mic,
  Sparkles,
  Lock,
  Crown,
  X,
  Plus,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';

interface TeamUpdateMeetingCardProps {
  role?: string | null;
  userEmail?: string | null;
  isPaidUser?: boolean;
  onUpgradeClick?: () => void;
}

interface AgentItem {
  id: string;
  name: string;
  workRole: string;
  status: string;
}

const DEFAULT_AGENTS: AgentItem[] = [
  {
    id: 'ig',
    name: 'Instagram Agent',
    workRole: 'Reels Growth & Viral Hooks',
    status: '200K views on last reel — Part 2 script ready',
  },
  {
    id: 'yt',
    name: 'YouTube Agent',
    workRole: 'CTR & Retention Strategist',
    status: 'CTR dip detected — 3 stronger hook angles queued',
  },
  {
    id: 'thumb',
    name: 'Thumbnail Agent',
    workRole: 'High-Contrast Visual Packaging',
    status: '2–3 high-contrast variants ready for A/B test',
  },
  {
    id: 'editor',
    name: 'Editor Agent',
    workRole: 'Timeline Pacing & Trend Alerts',
    status: '2 vertical edits scheduled + trending audio alert',
  },
];

export default function TeamUpdateMeetingCard({
  role,
  userEmail,
  isPaidUser = false,
  onUpgradeClick,
}: TeamUpdateMeetingCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [live, setLive] = useState(false);
  const [agents, setAgents] = useState<AgentItem[]>(DEFAULT_AGENTS);
  const [newName, setNewName] = useState('');
  const [newWorkRole, setNewWorkRole] = useState('');
  const [newInstruction, setNewInstruction] = useState('');
  const [note, setNote] = useState('');

  const ownerEmails = new Set([
    'zafarrajput@gmail.com',
    'zafarrajput989870@gmail.com',
    'usamaali567654567@gmail.com',
    'team.geniusworkagency@gmail.com',
  ]);
  const isOwner =
    role === 'owner' ||
    role === 'admin' ||
    Boolean(userEmail && ownerEmails.has(userEmail.toLowerCase()));

  const canUseTool = Boolean(isOwner || isPaidUser);

  const handleOpenPopup = () => {
    setIsOpen(true);
    if (!canUseTool) {
      setNote('This is a Paid Pro feature for users. 100% free for the owner.');
    } else {
      setNote('');
    }
  };

  const handleCreateAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canUseTool) {
      onUpgradeClick?.();
      setNote('Unlock a Pro plan to create a custom agent.');
      return;
    }
    if (!newName.trim() || !newWorkRole.trim()) {
      setNote('Enter the agent name and work role.');
      return;
    }

    const created: AgentItem = {
      id: `${Date.now()}`,
      name: newName.trim(),
      workRole: newWorkRole.trim(),
      status: newInstruction.trim()
        ? `Ready: ${newInstruction.trim()}`
        : 'Active — ready for live standup & task execution',
    };

    setAgents((prev) => [created, ...prev]);
    setNewName('');
    setNewWorkRole('');
    setNewInstruction('');
    setNote(`${created.name} deploy ho gaya.`);
  };

  const handleToggleMeeting = () => {
    if (!canUseTool) {
      if (typeof window !== 'undefined') { window.location.href = '/pricing?from=ai-agent-studio'; return; }
      onUpgradeClick?.();
      setNote('Live AI Agent Meeting is a Paid feature for users.');
      return;
    }
    setLive((prev) => !prev);
  };

  return (
    <>
      {/* Compact Dashboard Trigger Card */}
      <section className="rounded-2xl border border-slate-800 bg-[#101422] p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <Bot size={21} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold tracking-tight">AI Agent Studio</h3>
                {isOwner ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    <Sparkles size={11} /> Owner Free
                  </span>
                ) : isPaidUser ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
                    <Crown size={11} /> Pro Unlocked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                    <Lock size={11} /> Pro Add-on
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                Create your agent for any work — launch custom AI agents &amp; live team standups.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenPopup}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Open Studio <ExternalLink size={15} />
          </button>
          <a href="/ai-team" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-cyan-200 transition hover:bg-slate-800">Skill Builder</a>
          <button type="button" onClick={handleOpenPopup} className="hidden">
          </button>
        </div>
      </section>

      {/* Open Popup Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-agent-studio-title"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0d111d] p-6 text-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Bot className="text-indigo-400" size={20} />
                  <h2 id="ai-agent-studio-title" className="text-lg font-bold">
                    AI Agent Studio
                  </h2>
                  {isOwner ? (
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      Owner Unlimited Free
                    </span>
                  ) : !isPaidUser ? (
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                      Paid Feature for Users
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Create your agent for any work — video editing, thumbnails, client outreach, coding, or growth.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close popup"
                className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {/* Create Your Agent For Any Work Form */}
            <form
              onSubmit={handleCreateAgent}
              className="mt-5 rounded-xl border border-slate-800 bg-[#121726] p-4"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                  Create Your Agent for Any Work
                </h4>
                <span className="text-[11px] text-slate-400">
                  {agents.length} Active Agents
                </span>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Agent Name (e.g. Client Sales Agent)"
                  className="rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  value={newWorkRole}
                  onChange={(e) => setNewWorkRole(e.target.value)}
                  placeholder="Work / Department (e.g. Color Grading & QA)"
                  className="rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <input
                  type="text"
                  value={newInstruction}
                  onChange={(e) => setNewInstruction(e.target.value)}
                  placeholder="Task instruction (optional — e.g. Audit CTR & suggest 3 hooks)"
                  className="min-w-[220px] flex-1 rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    canUseTool
                      ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                      : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  }`}
                >
                  <Plus size={16} />
                  {canUseTool ? 'Create Agent' : 'Unlock to Create'}
                </button>
              </div>
            </form>

            {/* Active Agents & Live Team Meeting Room */}
            <div className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Your AI Workforce &amp; Team Standup
                </h4>
                <button
                  type="button"
                  onClick={handleToggleMeeting}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                    canUseTool
                      ? live
                        ? 'bg-rose-600 text-white hover:bg-rose-500'
                        : 'bg-emerald-600 text-white hover:bg-emerald-500'
                      : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  }`}
                >
                  <Mic size={14} />
                  {canUseTool
                    ? live
                      ? 'End Live Briefing'
                      : 'Start Team Briefing'
                    : 'Upgrade for Live Briefing'}
                </button>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {agents.map((agent) => (
                  <div
                    key={agent.id}
                    className="rounded-xl border border-slate-800 bg-[#121726] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-white">{agent.name}</p>
                        <p className="text-[11px] text-indigo-300">{agent.workRole}</p>
                      </div>
                      {live && canUseTool ? (
                        <Mic size={15} className="text-emerald-400" />
                      ) : (
                        <CheckCircle2 size={15} className="text-slate-500" />
                      )}
                    </div>
                    <p className="mt-2 text-xs text-slate-400">{agent.status}</p>
                  </div>
                ))}
              </div>
            </div>

            {note && (
              <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                {note}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
