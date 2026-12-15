'use client';
import { resolveCreatorGreetingName, resolveCreatorSubjectLabel, sanitizeEmailAddress, cleanOutreachCopy } from '@/lib/outreachName';
import React, { useEffect, useState } from 'react';
import {
  Send,
  Sparkles,
  Lock,
  Crown,
  X,
  ExternalLink,
  Radar,
  ShieldAlert,
  Globe,
  Mail,
  CheckCircle2,
  Copy,
} from 'lucide-react';

interface SellbirdAutopilotCardProps {
  role?: string | null;
  userEmail?: string | null;
  isPaidUser?: boolean;
  onUpgradeClick?: () => void;
}

interface ProspectItem {
  company: string;
  website?: string;
  email?: string;
  emailVerified?: boolean;
  score?: number;
  signal: string;
  subject?: string;
  draft: string;
  replyStatus: string;
}

interface FunnelStats {
  found: number;
  fit: number;
  emailed: number;
  replied: number;
  meetings: number;
}

const FREE_RUN_LIMIT = 10;

function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return '';
  const key = 'nexora_device_fp_v1';
  let existing = window.localStorage.getItem(key);
  if (!existing) {
    const raw = [
      navigator.userAgent,
      navigator.language,
      screen.width,
      screen.height,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
      crypto.randomUUID(),
    ].join('|');
    existing = btoa(unescape(encodeURIComponent(raw))).slice(0, 96);
    window.localStorage.setItem(key, existing);
  }
  return existing;
}

function toGmailComposeUrl(rawUrl: string): string {
  if (!rawUrl.startsWith('mailto:')) return rawUrl;
  const withoutScheme = rawUrl.slice(7);
  const qIdx = withoutScheme.indexOf('?');
  const addr = qIdx === -1 ? withoutScheme : withoutScheme.slice(0, qIdx);
  const params = new URLSearchParams(qIdx === -1 ? '' : withoutScheme.slice(qIdx + 1));
  const u = new URL('https://mail.google.com/mail/?view=cm&fs=1');
  if (addr) u.searchParams.set('to', decodeURIComponent(addr));
  const su = params.get('subject');
  const body = params.get('body');
  if (su) u.searchParams.set('su', su);
  if (body) u.searchParams.set('body', body);
  return u.toString();
}

export default function SellbirdAutopilotCard({
role,
  userEmail,
  isPaidUser = false,
  onUpgradeClick,
  onClose,
  fullPage,
}: {
  role?: 'owner' | 'admin' | 'user' | string | null;
  userEmail?: string | null;
  isPaidUser?: boolean;
  onUpgradeClick?: () => void;
  onClose?: () => void;
  fullPage?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [audienceMode, setAudienceMode] = useState<'agencies' | 'yt_micro_0_2k'>('agencies');
  const [offer, setOffer] = useState('');
  const [idealCustomer, setIdealCustomer] = useState('');
  const [senderName, setSenderName] = useState('');
  const [replyToEmail, setReplyToEmail] = useState('');
  const [intervalMinutes, setIntervalMinutes] = useState(15);
  const [remainingFree, setRemainingFree] = useState<number>(FREE_RUN_LIMIT);
  const ownerSource = typeof replyToEmail === 'string' ? replyToEmail : '';
  const isOwnerSession =
    ownerSource.toLowerCase().includes('zafarrajput989870@gmail.com') ||
    ownerSource.toLowerCase().includes('genuswork');
  const [loading, setLoading] = useState(false);
  const [sendingIdx, setSendingIdx] = useState<number | null>(null);
  const [sendingAll, setSendingAll] = useState(false);
  const [altSenderGmail, setAltSenderGmail] = useState('zafarrajput989870@gmail.com');
  const [spamRiskCount, setSpamRiskCount] = useState(0);
  const [queueIndices, setQueueIndices] = useState<number[]>([]);
  const [sentMap, setSentMap] = useState<Record<number, string>>({});
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [funnel, setFunnel] = useState<FunnelStats | null>(null);
  const [prospects, setProspects] = useState<ProspectItem[]>([]);
  const [note, setNote] = useState('');

  const modeSelect = (
    <select
      value={audienceMode}
      onChange={(e) => setAudienceMode(e.target.value === 'yt_micro_0_2k' ? 'yt_micro_0_2k' : 'agencies')}
      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100"
    >
      <option value="agencies">Agencies & Brands (Web Search)</option>
      <option value="yt_micro_0_2k">YouTube Creators (100-2K Subs | Active 10M)</option>
                  <option value="yt_growing_2k_25k">YouTube Creators (2K-25K Subs | Growing)</option>
    </select>
  );

  const isOwner =
    role === 'owner' ||
    role === 'admin' ||
    (userEmail && userEmail.toLowerCase() === 'zafarrajput@gmail.com');
  const isUnlimited = Boolean(isOwner || isPaidUser);

  useEffect(() => {
    if (!isOpen || isUnlimited) return;
    fetch('/api/sellbird/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        checkOnly: true,
        userEmail: userEmail || '',
        deviceId: getOrCreateDeviceId(),
        isPaidUser,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (typeof data?.remainingFree === 'number') {
          setRemainingFree(isOwnerSession ? FREE_RUN_LIMIT : data.remainingFree);
        }
      })
      .catch(() => {});
  }, [isOpen, isUnlimited, userEmail, isPaidUser]);

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offer.trim() || !idealCustomer.trim()) {
      setNote('Enter both an offer and an ideal customer/niche.');
      return;
    }
    setLoading(true);
    setNote('');
    setSentMap({});
    setQueueIndices([]);
    setCopiedIdx(null);
    try {
      const res = await fetch('/api/sellbird/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audienceMode,
          offer: offer.trim(),
          idealCustomer: idealCustomer.trim(),
          senderName: senderName.trim(),
          intervalMinutes,
          userEmail: isOwner ? 'zafarrajput@gmail.com' : userEmail || '',
          deviceId: getOrCreateDeviceId(),
          isPaidUser,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        if (typeof data?.remainingFree === 'number') setRemainingFree(isOwnerSession ? FREE_RUN_LIMIT : data.remainingFree);
        if (data?.code === 'IP_FREE_LIMIT_REACHED') {
          if (typeof window !== 'undefined') {
            window.location.href = '/pricing?from=sellbird';
            return;
          }
          onUpgradeClick?.();
        }
        setNote(data?.error || 'Free limit reached. Unlock Pro.');
        return;
      }
      if (typeof data?.remainingFree === 'number') setRemainingFree(isOwnerSession ? FREE_RUN_LIMIT : data.remainingFree);
      setFunnel(data.funnel || null);
      setProspects(data.prospects || []);
      const savedMsg = data?.savedToPipeline
        ? ` ? ${data.savedToPipeline} verified email(s) saved to CRM`
        : ' ? No public email found on scanned pages (drafts ready)';
      setNote(
        isUnlimited
          ? `Live scan complete (${intervalMinutes}m loop${savedMsg}).`
          : `Live scan complete${savedMsg}. ${data.remainingFree} free runs remaining on this IP.`
      );
    } catch {
      setNote('Network error - please try again.');
    } finally {
      setLoading(false);
    }
  };

  const buildGmailComposeUrl = (to: string, subject: string, body: string) => {
    const u = new URL('https://mail.google.com/mail/?view=cm&fs=1');
    u.searchParams.set('to', to);
    u.searchParams.set('su', subject);
    u.searchParams.set('body', body);
    return u.toString();
  };

  const openGmailFromRaw = (rawUrl: string, fallback: ProspectItem, subject: string) => {
    if (typeof window === 'undefined') return;
    if (rawUrl.startsWith('https://mail.google.com/')) {
      window.open(rawUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (rawUrl.startsWith('mailto:')) {
      const withoutScheme = rawUrl.slice(7);
      const qIdx = withoutScheme.indexOf('?');
      const addr = decodeURIComponent(qIdx === -1 ? withoutScheme : withoutScheme.slice(0, qIdx));
      const params = new URLSearchParams(qIdx === -1 ? '' : withoutScheme.slice(qIdx + 1));
      window.open(
        buildGmailComposeUrl(
          addr || fallback.email || '',
          params.get('subject') || subject,
          params.get('body') || fallback.draft || ''
        ),
        '_blank',
        'noopener,noreferrer'
      );
      return;
    }
    window.open(
      buildGmailComposeUrl(sanitizeEmailAddress(fallback.email), cleanOutreachCopy(subject), cleanOutreachCopy(fallback.draft)),
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleSendEmail = async (p: ProspectItem, idx: number) => {
    if (!p.emailVerified || !p.email) return;
    setSendingIdx(idx);
    const subject = p.subject && !/\bundefined\b/i.test(p.subject) ? p.subject : `Quick idea for ${resolveCreatorSubjectLabel({ channelTitle: p.company, email: p.email })}`;
    try {
      const res = await fetch('/api/sellbird/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: p.email,
          subject,
          body: p.draft,
          replyTo: replyToEmail.trim() || userEmail || undefined,
        }),
      });
      const data = await res.json();
      if (data?.ok && data?.mode === 'resend') {
        setSentMap((prev) => ({ ...prev, [idx]: 'Sent via NEXORA Mail' }));
      } else if (data?.ok && data?.mailtoUrl && typeof window !== 'undefined') {
        openGmailFromRaw(String(data.mailtoUrl), p, subject);
        setSentMap((prev) => ({ ...prev, [idx]: 'Opened in Gmail' }));
        setNote('Opened in Gmail compose so you can send directly from your Genus Work account.');
      } else if (typeof window !== 'undefined') {
        window.open(buildGmailComposeUrl(sanitizeEmailAddress(p.email), cleanOutreachCopy(subject), cleanOutreachCopy(p.draft)), '_blank', 'noopener,noreferrer');
        setSentMap((prev) => ({ ...prev, [idx]: 'Opened in Gmail' }));
        setNote('Opened in Gmail compose so you can send directly from your Genus Work account.');
      }
    } catch {
      if (typeof window !== 'undefined') {
        window.open(buildGmailComposeUrl(p.email, subject, p.draft || ''), '_blank', 'noopener,noreferrer');
        setSentMap((prev) => ({ ...prev, [idx]: 'Opened in Gmail' }));
        setNote('Opened in Gmail compose so you can send directly from your Genus Work account.');
      }
    } finally {
      setSendingIdx(null);
    }
  };

  const handleSendAll = async () => {
    const targets = prospects
      .map((p, idx) => ({ p, idx }))
      .filter(({ p, idx }) => p.emailVerified && p.email && !sentMap[idx]);
    if (targets.length === 0) return;
    setSendingAll(true);
    const first = targets[0];
    const rest = targets.slice(1).map((t) => t.idx);
    setQueueIndices(rest);
    await handleSendEmail(first.p, first.idx);
    if (rest.length > 0) {
      setNote(
        `Opened 1st in Gmail. Pop-up blockers stop bulk tabs ? ${rest.length} queued. Click "Open Next in Gmail" below.`
      );
    }
    setSpamRiskCount((c) => c + 1);
    setSendingAll(false);
  };

  const handleOpenNextQueued = async () => {
    if (queueIndices.length === 0) return;
    const [nextIdx, ...remaining] = queueIndices;
    setQueueIndices(remaining);
    const target = prospects[nextIdx];
    if (target) {
      await handleSendEmail(target, nextIdx);
    }
  };

  const handleDownloadLeadsPdf = () => {
    if (!prospects || prospects.length === 0) return;
    const win = window.open('', '_blank');
    if (!win) {
      setNote('Allow pop-ups to download/save the PDF file.');
      return;
    }
    const cards = prospects
      .map((raw, i) => {
        const item = raw as any;
        const title = item.name || item.title || item.channelTitle || 'Creator';
        const email = item.email || 'N/A';
        const link = item.website || item.channelUrl || '';
        const summary = item.summary || item.role || item.snippet || '';
        const subject = item.subject || '';
        const body = item.body || item.draft || item.message || '';
        return `
        <div style="border:1px solid #cbd5e1;border-radius:8px;padding:12px;margin-bottom:12px;page-break-inside:avoid;">
          <div style="font-weight:700;font-size:14px;">${i + 1}. ${title}</div>
          <div style="font-size:12px;color:#047857;">Email: <strong>${email}</strong></div>
          <div style="font-size:11px;color:#475569;">Channel: ${link}</div>
          <div style="font-size:11px;color:#334155;">${summary}</div>
          <pre style="font-size:11px;background:#f8fafc;padding:8px;border-radius:6px;white-space:pre-wrap;">Subject: ${subject}\n\n${body}</pre>
        </div>`;
      })
      .join('');

    win.document.write(`<!doctype html><html><head><meta charset="utf-8"/><title>NEXORA Creator Leads</title></head><body style="font-family:Arial,sans-serif;padding:20px;"><h2>NEXORA Verified Creator Leads (Sender: ${altSenderGmail})</h2>${cards}<script>window.onload=()=>window.print();</script></body></html>`);
    win.document.close();
  }

  const handleCopyDraft = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
    } catch {
      setNote('Copy failed - select and copy manually.');
    }
  };

  return (
    <>
      <section className="rounded-2xl border border-slate-800 bg-[#101422] p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <Send size={21} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold tracking-tight">
                  NEXORA Business Outreach
                </h3>
                {isOwner ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    <Sparkles size={11} /> Owner Unlimited Free
                  </span>
                ) : isPaidUser ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
                    <Crown size={11} /> Pro Unlimited
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                    <Lock size={11} /> Daily Free Trial ({FREE_RUN_LIMIT} Runs) ? Upgrade After Limit
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                Global niche client discovery, real public email extraction, multi-user reply-to &amp; CRM sync.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (typeof remainingFree === 'number' && remainingFree <= 0 && typeof window !== 'undefined') {
                window.location.href = '/pricing?from=sellbird';
                return;
              }
              setIsOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 px-3.5 py-2 shrink-0.5 text-sm font-semibold text-slate-950  hover:bg-amber-400"
          >
            Open Outreach <ExternalLink size={15} />
          </button>
        </div>
      </section>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 "
          role="dialog"
          aria-modal="true"
        >
          <div className="{fullPage ? 'w-full max-w-5xl' : 'max-h-[90vh] w-full max-w-3xl overflow-y-auto'} rounded-2xl border border-slate-700/80 bg-[#0d111d] p-6 text-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-bold">NEXORA Business Outreach</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Works for any user, country, and niche - zero fabricated or guessed emails.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href="/sellbird"
                  className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 shrink-0 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
                >
                  Open CRM Pipeline
                </a>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close popup"
                  className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <form
              onSubmit={handleRun}
              className="mt-4 space-y-3 rounded-xl border border-slate-800 bg-[#121726] p-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">{modeSelect}</div>
                <input
                  type="text"
                  value={offer}
                  onChange={(e) => setOffer(e.target.value)}
                  placeholder="User offer (e.g. SEO Audits, Video Editing)"
                  className="rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none"
                />
                <input
                  type="text"
                  value={idealCustomer}
                  onChange={(e) => setIdealCustomer(e.target.value)}
                  placeholder="Niche & country/city (e.g. Clinics in Dubai)"
                  className="rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none"
                />
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your name / agency (optional)"
                  className="rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none"
                />
                <input
                  type="email"
                  value={replyToEmail}
                  onChange={(e) => setReplyToEmail(e.target.value)}
                  placeholder="Your Reply-To email (optional)"
                  className="rounded-xl border border-slate-700 bg-[#0b0e18] px-3 py-2 text-sm text-white outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <Radar size={14} className="text-amber-400" />
                  <select
                    value={intervalMinutes}
                    onChange={(e) => setIntervalMinutes(Number(e.target.value))}
                    className="rounded-lg border border-slate-700 bg-[#0b0e18] px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value={15}>Check every 15 min</option>
                    <option value={30}>Check every 30 min</option>
                    <option value={60}>Check every 60 min</option>
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  {!isUnlimited && (
                    <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                      <ShieldAlert size={13} /> IP Trial Left: {remainingFree}/{FREE_RUN_LIMIT}
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400"
                  >
                    <Send size={15} />
                    {loading ? 'Scanning Web...' : 'Find Clients & Draft'}
                  </button>
                </div>
              </div>
            </form>

            {note && (
              <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                {note}
              </p>
            )}

            {funnel && (
              <div className="mt-4 grid grid-cols-5 gap-2 rounded-xl border border-slate-800 bg-[#121726] p-3 text-center text-xs">
                <div><p className="font-bold text-white">{funnel.found}</p><p className="text-slate-400">Found</p></div>
                <div><p className="font-bold text-white">{funnel.fit}</p><p className="text-slate-400">High Fit</p></div>
                <div><p className="font-bold text-white">{funnel.emailed}</p><p className="text-slate-400">Verified</p></div>
                <div><p className="font-bold text-white">{funnel.replied}</p><p className="text-slate-400">Replied</p></div>
                <div><p className="font-bold text-emerald-300">{funnel.meetings}</p><p className="text-slate-400">Booked</p></div>
              </div>
            )}

            {prospects.length > 0 && (
              <div className="mt-3 space-y-2.5 text-xs">
                {prospects.some((p, idx) => p.emailVerified && p.email && !sentMap[idx]) && (
                  <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5">
                    <span className="text-xs font-medium text-emerald-200">
                      {prospects.filter((p) => p.emailVerified && p.email).length} verified client(s) ready for instant dispatch
                    </span>
                    <button
                      type="button"
                      disabled={sendingAll}
                      onClick={handleSendAll}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                    >
                      <Send size={13} />
                      {sendingAll ? 'Starting Queue...' : 'Send All (Queue Gmail)'}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadLeadsPdf}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-700"
                    >
                      Download / Save PDF
                    </button>
                  </div>
                )}
                {prospects.map((p, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-800 bg-[#121726] p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-white">{p.company}</p>
                        {typeof p.score === 'number' && (
                          <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                            Fit {p.score}%
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-amber-300">{p.replyStatus}</span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
                      {p.website && (
                        <a
                          href={p.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-cyan-300 hover:underline"
                        >
                          <Globe size={12} /> {p.website.replace(/^https?:\/\//, '').slice(0, 42)}
                        </a>
                      )}
                      {p.emailVerified && p.email && (
                        <span className="inline-flex items-center gap-1 text-emerald-300">
                          <Mail size={12} /> {p.email}
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-[11px] text-slate-400">{p.signal}</p>
                    <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-[#0b0e18] p-2.5 font-mono text-[11px] text-slate-200">
                      {p.draft}
                    </pre>

                    <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyDraft(p.draft, idx)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0b0e18] px-3 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-800"
                      >
                        <Copy size={12} />
                        {copiedIdx === idx ? 'Copied' : 'Copy Draft'}
                      </button>

                      {p.emailVerified && p.email && (
                        sentMap[idx] ? (
                          <div className="inline-flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                              <CheckCircle2 size={13} /> {sentMap[idx]}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleSendEmail(p, idx)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/20"
                            >
                              <ExternalLink size={11} /> Open Gmail
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={sendingIdx === idx}
                            onClick={() => handleSendEmail(p, idx)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-[11px] font-semibold text-slate-950 hover:bg-emerald-400"
                          >
                            <Send size={12} />
                            {sendingIdx === idx ? 'Sending...' : 'Send Outreach Email'}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );

}

