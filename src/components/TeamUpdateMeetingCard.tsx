'use client';

import React, { useState } from 'react';
import { Users, Mic, Sparkles, Lock, Crown } from 'lucide-react';

interface TeamUpdateMeetingCardProps {
  role?: string | null;
  userEmail?: string | null;
  isPaidUser?: boolean;
  onUpgradeClick?: () => void;
}

const AGENTS = [
  { name: 'Instagram Agent', status: '200K views on last reel — Part 2 ready' },
  { name: 'YouTube Agent', status: 'CTR dip detected — needs stronger hook' },
  { name: 'Thumbnail Agent', status: '2–3 high-contrast variants queued' },
  { name: 'Editor Agent', status: '2 reels scheduled + trending alert' },
];

export default function TeamUpdateMeetingCard({
  role,
  userEmail,
  isPaidUser = false,
  onUpgradeClick,
}: TeamUpdateMeetingCardProps) {
  const [live, setLive] = useState(false);
  const [note, setNote] = useState('');

  const isOwner =
    role === 'owner' ||
    role === 'admin' ||
    (userEmail && userEmail.toLowerCase() === 'zafarrajput@gmail.com');

  const canUseMeeting = Boolean(isOwner || isPaidUser);

  const handleStartMeeting = () => {
    if (!canUseMeeting) {
      onUpgradeClick?.();
      setNote('Team Update Meeting users ke liye Paid feature hai. Plan upgrade karein.');
      return;
    }
    setLive((prev) => !prev);
    setNote(
      isOwner
        ? 'Owner Mode active — unlimited free team standup.'
        : 'Pro access active — meeting session started.'
    );
  };

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#101422] p-5 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Users className="text-amber-400" size={20} />
          <div>
            <h3 className="text-sm font-semibold">Team Update Meeting (AI Agents)</h3>
            <p className="text-xs text-slate-400">
              Instagram, YouTube, Thumbnail & Editor agents ka live standup room.
            </p>
          </div>
        </div>

        {isOwner ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300">
            <Sparkles size={12} /> Owner Free Access
          </span>
        ) : isPaidUser ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-3 py-1 text-[11px] font-semibold text-indigo-300">
            <Crown size={12} /> Pro Unlocked
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-semibold text-amber-300">
            <Lock size={12} /> Paid for Users
          </span>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {AGENTS.map((agent) => (
          <div
            key={agent.name}
            className="rounded-xl border border-slate-800 bg-[#0b0e18] p-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-100">{agent.name}</span>
              <Mic size={13} className={live && canUseMeeting ? 'text-emerald-400' : 'text-slate-500'} />
            </div>
            <p className="mt-1 text-[11px] text-slate-400">{agent.status}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleStartMeeting}
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
            canUseMeeting
              ? 'bg-indigo-600 text-white hover:bg-indigo-500'
              : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
          }`}
        >
          {canUseMeeting
            ? live
              ? 'End Team Meeting'
              : 'Start Team Meeting'
            : 'Unlock Paid Feature'}
        </button>

        {!isOwner && !isPaidUser && (
          <span className="text-xs text-slate-400">
            Owner ke liye free, users ke liye paid add-on.
          </span>
        )}
      </div>

      {note && <p className="mt-2.5 text-xs text-amber-300">{note}</p>}
    </section>
  );
}
