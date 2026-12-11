'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  MessageSquare,
  Laptop,
  CheckCircle2,
  XCircle,
  Send,
  Link2,
  Sparkles,
  ShieldCheck,
  Globe,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';

interface BindingItem {
  phone: string;
  email: string;
  pcLabel: string;
  lastHeartbeat: number;
  pcOnline: boolean;
}

interface LogItem {
  id: string;
  phone: string;
  email: string;
  command: string;
  reply: string;
  timestamp: string;
  pcOnline: boolean;
}

interface ApprovalItem {
  id: string;
  email: string;
  phone: string;
  channel: string;
  topic: string;
  summary: string;
  safeCheck: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

export default function WhatsAppBridgePage() {
  const user = useAppStore((s) => s.user);
  const email = user?.email || 'owner@nexora.app';

  const [phone, setPhone] = useState('923001234567');
  const [pcLabel, setPcLabel] = useState('Primary Windows PC');
  const [country, setCountry] = useState('PK');
  const [adultAdsAllowed, setAdultAdsAllowed] = useState(false);

  const [bindings, setBindings] = useState<BindingItem[]>([]);
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [testCmd, setTestCmd] = useState('script Mughal Empire untold strategy');
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const refreshState = useCallback(async () => {
    const res = await fetch(
      `/api/whatsapp/heartbeat?email=${encodeURIComponent(email)}&country=${encodeURIComponent(country)}`
    );
    if (res.ok) {
      const data = await res.json();
      setBindings(data.bindings || []);
      setLogs(data.logs || []);
      setApprovals(data.approvals || []);
      setAdultAdsAllowed(Boolean(data.adPolicy?.adultAdsAllowed));
    }
  }, [email, country]);

  useEffect(() => {
    refreshState();
    const timer = setInterval(async () => {
      await fetch('/api/whatsapp/heartbeat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      refreshState();
    }, 25000);
    return () => clearInterval(timer);
  }, [email, refreshState]);

  const handleLinkWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/whatsapp/heartbeat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, phone, pcLabel }),
    });
    if (res.ok) {
      setStatusMsg(`Linked +${phone.replace(/[^\d]/g, '')} to ${email} (${pcLabel}).`);
      refreshState();
    }
  };

  const handleSendTest = async (customCmd?: string) => {
    const textToSend = (customCmd ?? testCmd).trim();
    if (!textToSend) return;
    setSending(true);
    try {
      await fetch('/api/whatsapp/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ simulator: true, phone, text: textToSend }),
      });
      await refreshState();
    } finally {
      setSending(false);
    }
  };

  const handlePcApproval = async (approvalId: string, decision: 'APPROVED' | 'REJECTED') => {
    await fetch('/api/whatsapp/heartbeat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, approvalId, decision }),
    });
    refreshState();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            PC + WHATSAPP DUAL APPROVAL &amp; GEO AD SHIELD
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            WhatsApp Remote Command &amp; Approval Center
          </h1>
          <p className="mt-1 text-sm text-muted">
            Every video draft displays its topic, channel, and safety check on both PC and WhatsApp —
            nothing uploads until approved.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-300">
          <Laptop size={15} /> PC Heartbeat Active ({email})
        </div>
      </div>

      {/* Dual PC + WhatsApp Upload Approval Queue */}
      <div className="rounded-2xl border border-accent/40 bg-panel p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <ShieldCheck size={18} className="text-accent" /> Upload Approval Queue (Syncs with WhatsApp &amp; PC)
          </div>
          <span className="text-xs text-muted">Adult/18+ content auto-blocked</span>
        </div>

        {approvals.length === 0 ? (
          <p className="text-xs text-muted">
            No pending uploads. Send <code>script &lt;topic&gt;</code> on WhatsApp (or test below) to create a verified draft for approval.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {approvals.map((item) => (
              <div key={item.id} className="rounded-xl border border-line bg-background/80 p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-accent">{item.id} • {item.channel}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      item.status === 'APPROVED'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : item.status === 'REJECTED'
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold text-white">Topic: {item.topic}</p>
                <p className="mt-1 text-slate-300">{item.summary}</p>
                <p className="mt-1 text-[11px] text-emerald-300">Safety Check: {item.safeCheck}</p>

                {item.status === 'PENDING' && (
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handlePcApproval(item.id, 'APPROVED')}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-500"
                    >
                      Approve Upload on PC
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePcApproval(item.id, 'REJECTED')}
                      className="rounded-lg border border-rose-500/40 px-3 py-1.5 font-semibold text-rose-300 hover:bg-rose-500/10"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Region & Religion-Based Ad Restriction Policy */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-panel p-5 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Globe size={17} className="text-accent" /> Regional &amp; Cultural Ad Restriction Guardrail
          </div>
          <p className="text-xs text-muted">
            Google AdSense & AdMob strictly prohibit adult/explicit ads and illegal activity worldwide; geo-locks also enforce local/religious bans (PK, SA, AE, ID, MY, etc.).
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="rounded-xl border border-line bg-background px-3 py-2 text-xs text-white"
          >
            <option value="PK">Pakistan (PK)</option>
            <option value="SA">Saudi Arabia (SA)</option>
            <option value="AE">UAE (AE)</option>
            <option value="ID">Indonesia (ID)</option>
            <option value="US">United States (US)</option>
            <option value="GB">United Kingdom (GB)</option>
            <option value="DE">Germany (DE)</option>
          </select>
          <span
            className={`rounded-xl px-3 py-2 text-xs font-semibold ${
              adultAdsAllowed
                ? 'border border-amber-500/40 bg-amber-500/15 text-amber-300'
                : 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
            }`}
          >
            {'AdSense/AdMob Shield: Adult & Illegal Blocked'}
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleLinkWhatsApp}
          className="space-y-4 rounded-2xl border border-line bg-panel p-5"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Link2 size={17} className="text-accent" /> 1. Link Client WhatsApp to Email &amp; PC
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">Linked Account Email</label>
            <input
              type="text"
              value={email}
              disabled
              className="w-full rounded-xl border border-line bg-background/60 px-3.5 py-2 text-sm text-slate-300"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">Client WhatsApp Number</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-line bg-background px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">Authorized PC Name</label>
            <input
              type="text"
              value={pcLabel}
              onChange={(e) => setPcLabel(e.target.value)}
              className="w-full rounded-xl border border-line bg-background px-3.5 py-2 text-sm text-white"
            />
          </div>
          <button type="submit" className="btn-primary inline-flex items-center gap-2">
            <MessageSquare size={16} /> Link WhatsApp &amp; Start PC Heartbeat
          </button>
          {statusMsg && <p className="text-xs text-emerald-300">{statusMsg}</p>}
          {bindings.length > 0 && (
            <div className="space-y-2 border-t border-line pt-3">
              {bindings.map((b) => (
                <div key={b.phone} className="flex items-center justify-between rounded-xl border border-line bg-background/60 px-3 py-2 text-xs">
                  <span>+{b.phone} ({b.pcLabel})</span>
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <CheckCircle2 size={14} /> PC Online
                  </span>
                </div>
              ))}
            </div>
          )}
        </form>

        <div className="space-y-4 rounded-2xl border border-line bg-panel p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Sparkles size={17} className="text-accent" /> 2. Test WhatsApp Commands &amp; Approval
          </div>
                    <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleSendTest('script Ertugrul battle strategy')}
              className="rounded-xl bg-[#6d5dfc] px-3 py-3 text-xs font-bold text-white shadow transition hover:bg-[#5c4cf0]"
            >
              1. Nayi Video Script Banao
            </button>
            <button
              type="button"
              onClick={() => handleSendTest('approve')}
              className="rounded-xl bg-emerald-600 px-3 py-3 text-xs font-bold text-white shadow transition hover:bg-emerald-500"
            >
              2. Haan, Upload Kar Do (Approve)
            </button>
            <button
              type="button"
              onClick={() => handleSendTest('reject')}
              className="rounded-xl bg-rose-600 px-3 py-3 text-xs font-bold text-white shadow transition hover:bg-rose-500"
            >
              3. Roko / Cancel Karo
            </button>
            <button
              type="button"
              onClick={() => handleSendTest('status')}
              className="rounded-xl bg-sky-600 px-3 py-3 text-xs font-bold text-white shadow transition hover:bg-sky-500"
            >
              4. Channels Check Karo
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={testCmd}
              onChange={(e) => setTestCmd(e.target.value)}
              className="flex-1 rounded-xl border border-line bg-background px-3.5 py-2 text-sm text-white"
            />
            <button
              type="button"
              disabled={sending}
              onClick={() => handleSendTest()}
              className="btn-primary inline-flex items-center gap-1.5"
            >
              <Send size={15} /> Send
            </button>
          </div>

          <div className="max-h-72 space-y-2.5 overflow-y-auto rounded-xl border border-line bg-background/70 p-3">
            {logs.map((log) => (
              <div key={log.id} className="space-y-1 border-b border-line pb-2 last:border-b-0">
                <div className="flex items-center justify-between text-[11px] text-muted">
                  <span>+{log.phone} • {log.timestamp}</span>
                  <span>{log.pcOnline ? 'PC Online' : 'PC Offline'}</span>
                </div>
                <p className="text-xs font-semibold text-accent">&gt; {log.command}</p>
                <pre className="whitespace-pre-wrap font-sans text-xs text-slate-200">{log.reply}</pre>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}


