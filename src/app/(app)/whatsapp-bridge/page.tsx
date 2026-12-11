'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { MessageSquare, Laptop, CheckCircle2, XCircle, Send, Link2, Sparkles } from 'lucide-react';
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

export default function WhatsAppBridgePage() {
  const user = useAppStore((s) => s.user);
  const email = user?.email || 'owner@nexora.app';

  const [phone, setPhone] = useState('923001234567');
  const [pcLabel, setPcLabel] = useState('Primary Windows PC');
  const [bindings, setBindings] = useState<BindingItem[]>([]);
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [testCmd, setTestCmd] = useState('script Mughal Empire untold secret');
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const refreshState = useCallback(async () => {
    const res = await fetch(`/api/whatsapp/heartbeat?email=${encodeURIComponent(email)}`);
    if (res.ok) {
      const data = await res.json();
      setBindings(data.bindings || []);
      setLogs(data.logs || []);
    }
  }, [email]);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            REMOTE CREATOR BRIDGE
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            WhatsApp Remote Command Center
          </h1>
          <p className="mt-1 text-sm text-muted">
            Run scripts, competitor research, MCN status, and promotions from WhatsApp anywhere —
            locked to your active email-linked PC.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-300">
          <Laptop size={15} /> PC Heartbeat Active ({email})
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
            <label className="mb-1 block text-xs text-muted">
              Client WhatsApp Number (with country code, e.g. 923001234567)
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="923001234567"
              className="w-full rounded-xl border border-line bg-background px-3.5 py-2 text-sm text-white focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">Authorized PC Name</label>
            <input
              type="text"
              value={pcLabel}
              onChange={(e) => setPcLabel(e.target.value)}
              className="w-full rounded-xl border border-line bg-background px-3.5 py-2 text-sm text-white focus:border-accent focus:outline-none"
            />
          </div>
          <button type="submit" className="btn-primary inline-flex items-center gap-2">
            <MessageSquare size={16} /> Link WhatsApp &amp; Start PC Heartbeat
          </button>
          {statusMsg && <p className="text-xs text-emerald-300">{statusMsg}</p>}

          {bindings.length > 0 && (
            <div className="space-y-2 border-t border-line pt-3">
              <p className="text-xs font-semibold text-slate-300">Linked Devices</p>
              {bindings.map((b) => (
                <div
                  key={b.phone}
                  className="flex items-center justify-between rounded-xl border border-line bg-background/60 px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">+{b.phone}</p>
                    <p className="text-muted">
                      {b.pcLabel} • {b.email}
                    </p>
                  </div>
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
            <Sparkles size={17} className="text-accent" /> 2. Test WhatsApp Remote Commands
          </div>
          <p className="text-xs text-muted">
            Quick-test how your client commands NEXORA from mobile WhatsApp while this PC is on:
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              'script Ertugrul battle strategy',
              'competitor 3D animated comedy shorts',
              'status',
              'promo PKR 10,000',
              'post-suite',
            ].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setTestCmd(preset);
                  handleSendTest(preset);
                }}
                className="rounded-lg border border-line bg-background px-2.5 py-1.5 text-xs text-slate-200 transition hover:border-accent"
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={testCmd}
              onChange={(e) => setTestCmd(e.target.value)}
              placeholder="Type WhatsApp message: script ..., competitor ..., status"
              className="flex-1 rounded-xl border border-line bg-background px-3.5 py-2 text-sm text-white focus:border-accent focus:outline-none"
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
            {logs.length === 0 ? (
              <p className="text-xs text-muted">
                No commands yet. Link your WhatsApp number on the left and send a command above.
              </p>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="space-y-1.5 border-b border-line pb-2.5 last:border-b-0">
                  <div className="flex items-center justify-between text-[11px] text-muted">
                    <span>
                      +{log.phone} • {log.timestamp}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {log.pcOnline ? (
                        <>
                          <CheckCircle2 size={12} className="text-emerald-400" /> Executed on PC
                        </>
                      ) : (
                        <>
                          <XCircle size={12} className="text-rose-400" /> PC Offline
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-accent">&gt; {log.command}</p>
                  <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-200">
                    {log.reply}
                  </pre>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-panel p-5 text-xs text-slate-300">
        <p className="font-semibold text-white">Live Meta WhatsApp Cloud API Webhook Endpoint</p>
        <p className="mt-1 text-muted">
          Webhook URL: <code className="text-accent">/api/whatsapp/webhook</code> • Verify Token:{' '}
          <code className="text-accent">nexora-wa-verify</code> (or set{' '}
          <code>WHATSAPP_CLOUD_TOKEN</code>, <code>WHATSAPP_PHONE_NUMBER_ID</code>, and{' '}
          <code>WHATSAPP_VERIFY_TOKEN</code> in Vercel Environment Variables).
        </p>
      </div>
    </div>
  );
}
