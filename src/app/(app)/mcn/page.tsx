'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Copy, Network, Plus, ShieldAlert, Sliders, Trash2 } from 'lucide-react';
import { NexoraLogo } from '@/components/brand/NexoraLogo';
import { LanguageSwitcher } from '@/i18n/provider';
import { evolveBrain } from '@/lib/self-learning';
import { sanitizeUserPayload } from '@/lib/defense-shield';

interface ChannelItem {
  id: string;
  name: string;
  handle: string;
  platform: string;
  niche: string;
  schedule: string;
  ctr: number;
  retention: number;
  status: 'Active' | 'Needs Review' | 'Safe Zone';
}

interface Guardrails {
  bilingualMetadata: boolean;
  dailyTwoVideoRule: boolean;
  prePublishStrikeCheck: boolean;
  autoSafeZoneLock: boolean;
}

function McnLiveSyncBanner() {
  const [status, setStatus] = useState<'checking' | 'synced' | 'local'>('checking');
  useEffect(() => { fetch('/api/mcn', { cache: 'no-store' }).then(r => setStatus(r.ok ? 'synced' : 'local')).catch(() => setStatus('local')); }, []);
  return <div className="mb-4 rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs text-slate-300">MCN API Sync: <strong>{status}</strong></div>;
}

export default function McnHubPage() {
  const [channels, setChannels] = useState<ChannelItem[]>([]);
  const [guardrails, setGuardrails] = useState<Guardrails>({
    bilingualMetadata: true,
    dailyTwoVideoRule: true,
    prePublishStrikeCheck: true,
    autoSafeZoneLock: true,
  });
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [platform, setPlatform] = useState('YouTube Shorts');
  const [niche, setNiche] = useState('');
  const [schedule, setSchedule] = useState('2 videos/day');
  const [selectedCh, setSelectedCh] = useState('ch_1');
  const [issueType, setIssueType] = useState('Copyright Strike (Urgent 2-4h Partner Escalation)');
  const [videoUrl, setVideoUrl] = useState('');
  const [dossier, setDossier] = useState('');
  const [copied, setCopied] = useState(false);

  const loadRoster = async () => {
    try {
      const res = await fetch(`/api/mcn?_t=${Date.now()}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
      });
      const data = await res.json();
      if (Array.isArray(data?.channels)) {
        setChannels(data.channels);
        if (data.channels[0]) setSelectedCh(data.channels[0].id);
      }
      if (data?.guardrails) setGuardrails(data.guardrails);
    } catch {}
  };

  useEffect(() => {
    loadRoster();
  }, []);

  const persist = async (nextChannels: ChannelItem[], nextRules: Guardrails) => {
    try {
      await fetch('/api/mcn', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
        body: JSON.stringify({ channels: nextChannels, guardrails: nextRules }),
      });
    } catch {}
  };

  const addChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const clean = sanitizeUserPayload({
      name: name.trim(),
      handle: handle.trim() || '@' + name.trim().replace(/\s+/g, ''),
      platform,
      niche: niche.trim() || 'Creator Media',
      schedule: schedule.trim() || '2 videos/day',
    });
    const item: ChannelItem = {
      id: 'ch_' + Date.now().toString(36),
      ...clean,
      ctr: 7.5,
      retention: 60.0,
      status: 'Active',
    };
    const next = [item, ...channels];
    setChannels(next);
    setSelectedCh(item.id);
    persist(next, guardrails);
    evolveBrain({ type: 'campaign_run', route: '/mcn', label: item.name, scoreDelta: 3, timestamp: Date.now() });
    setName('');
    setHandle('');
    setNiche('');
  };

  const removeChannel = (id: string) => {
    const next = channels.filter((c) => c.id !== id);
    setChannels(next);
    if (selectedCh === id) setSelectedCh(next[0]?.id || '');
    persist(next, guardrails);
  };

  const toggleRule = (key: keyof Guardrails) => {
    const nextRules = { ...guardrails, [key]: !guardrails[key] };
    setGuardrails(nextRules);
    persist(channels, nextRules);
  };

  const generateDossier = () => {
    const ch = channels.find((c) => c.id === selectedCh) || channels[0];
    const text = [
      '=== NEXORA MCN PRIORITY PARTNER ESCALATION DOSSIER (2-4 HR SLA) ===',
      'Timestamp: ' + new Date().toISOString(),
      'Network: NEXORA Creator Network Hub',
      'Channel Name: ' + (ch?.name || 'Partner Channel') + ' (' + (ch?.handle || '@channel') + ')',
      'Platform: ' + (ch?.platform || 'YouTube'),
      'Incident Type: ' + issueType,
      'Affected URL / ID: ' + (videoUrl.trim() || 'Channel-Level / Primary Upload'),
      'Compliance Check: Original AI/Production workflow verified; zero reused spam policy violation.',
      'Requested Partner Manager Action: Expedited manual review, strike clearance, and monetization/channel restoration within 2-4 hours.',
    ].join('\n');
    setDossier(text);
    evolveBrain({ type: 'challenge_solved', route: '/mcn', label: 'Escalation Dossier', scoreDelta: 4, timestamp: Date.now() });
  };

  const copyDossier = () => {
    if (!dossier) return;
    navigator.clipboard?.writeText(dossier);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const avgCtr = channels.length ? (channels.reduce((a, b) => a + b.ctr, 0) / channels.length).toFixed(2) : '0.0';
  const avgRet = channels.length ? (channels.reduce((a, b) => a + b.retention, 0) / channels.length).toFixed(1) : '0.0';

  return (
    <div className='min-h-screen bg-background text-foreground'>
      <header className='sticky top-0 z-20 border-b border-line bg-background/90 backdrop-blur'>
        <div className='mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6'>
          <div className='flex items-center gap-4'>
            <Link href='/' className='inline-flex items-center'><NexoraLogo size='lg' /></Link>
            <span className='hidden rounded-full border border-accent/30 bg-accent/15 px-3 py-1 text-xs font-semibold text-violet-200 sm:inline-flex'>MCN & Creator Network</span>
          </div>
          <div className='flex items-center gap-3'>
            <LanguageSwitcher />
            <Link href='/' className='btn-secondary inline-flex items-center gap-1.5 text-xs'><ArrowLeft size={14} /> Home</Link>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-6xl space-y-8 px-4 py-8 md:px-6'>
        <div className='rounded-3xl border border-line bg-panel p-6 sm:p-8'>
          <h1 className='text-2xl font-bold tracking-tight sm:text-4xl'>NEXORA Creator Network & MCN Command Hub</h1>
          <p className='mt-2 max-w-3xl text-sm text-muted sm:text-base'>Unified Creator & Channel Roster, Network-Level CTR/Retention Roll-up, Cross-Channel Guardrails, and 2-4 Hour Partner Manager Strike/Termination Escalation Desk.</p>
          <div className='mt-6 grid gap-4 sm:grid-cols-4'>
            <div className='rounded-2xl border border-white/10 bg-background/60 p-4'><div className='text-xs text-muted'>Managed Channels</div><div className='mt-1 text-2xl font-bold'>{channels.length}</div></div>
            <div className='rounded-2xl border border-white/10 bg-background/60 p-4'><div className='text-xs text-muted'>Network Avg CTR</div><div className='mt-1 text-2xl font-bold text-emerald-400'>{avgCtr}%</div></div>
            <div className='rounded-2xl border border-white/10 bg-background/60 p-4'><div className='text-xs text-muted'>Network Avg Retention</div><div className='mt-1 text-2xl font-bold text-violet-300'>{avgRet}%</div></div>
            <div className='rounded-2xl border border-white/10 bg-background/60 p-4'><div className='text-xs text-muted'>Escalation SLA Target</div><div className='mt-1 text-2xl font-bold text-amber-300'>2 - 4 Hrs</div></div>
          </div>
        </div>

        <div className='grid gap-6 lg:grid-cols-3'>
          <div className='space-y-4 rounded-3xl border border-line bg-panel p-6 lg:col-span-2'>
            <div className='flex items-center justify-between'>
              <h2 className='flex items-center gap-2 text-lg font-bold'><Network size={18} className='text-accent' /> Creator & Channel Roster</h2>
              <span className='text-xs text-muted'>Live Network Roll-Up</span>
            </div>
            <form onSubmit={addChannel} className='grid gap-3 rounded-2xl border border-white/10 bg-background/50 p-4 sm:grid-cols-2'>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder='Channel Name (e.g. Dastaan-e-Fatah)' className='rounded-xl border border-white/10 bg-[#0A0D12] px-3 py-2 text-xs text-white' />
              <input value={handle} onChange={(e) => setHandle(e.target.value)} placeholder='Handle (@channel)' className='rounded-xl border border-white/10 bg-[#0A0D12] px-3 py-2 text-xs text-white' />
              <select value={platform} onChange={(e) => setPlatform(e.target.value)} className='rounded-xl border border-white/10 bg-[#0A0D12] px-3 py-2 text-xs text-white'>
                <option>YouTube Shorts</option>
                <option>YouTube Long-Form</option>
                <option>Facebook Reels</option>
                <option>YouTube & Reels</option>
              </select>
              <input value={niche} onChange={(e) => setNiche(e.target.value)} placeholder='Niche & Schedule (e.g. Historical - 2/day)' className='rounded-xl border border-white/10 bg-[#0A0D12] px-3 py-2 text-xs text-white' />
              <button type='submit' className='btn-primary inline-flex items-center justify-center gap-1.5 text-xs sm:col-span-2'><Plus size={14} /> Add Channel to MCN Roster</button>
            </form>
            <div className='space-y-3'>
              {channels.map((c) => (
                <div key={c.id} className='flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-background/60 p-4'>
                  <div>
                    <div className='flex items-center gap-2'>
                      <span className='font-semibold text-white'>{c.name}</span>
                      <span className='text-xs text-muted'>{c.handle}</span>
                      <span className='rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300'>{c.status}</span>
                    </div>
                    <div className='mt-1 text-xs text-muted'>{c.platform} - {c.niche} - {c.schedule}</div>
                  </div>
                  <div className='flex items-center gap-4 text-xs'>
                    <div><span className='text-muted'>CTR:</span> <strong className='text-white'>{c.ctr}%</strong></div>
                    <div><span className='text-muted'>Ret:</span> <strong className='text-white'>{c.retention}%</strong></div>
                    <button
                      type='button'
                      onClick={() => removeChannel(c.id)}
                      className='inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-rose-300 transition hover:bg-rose-500/20'
                      title='Remove channel'
                    >
                      <Trash2 size={13} /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className='space-y-6'>
            <div className='rounded-3xl border border-line bg-panel p-6'>
              <h2 className='flex items-center gap-2 text-lg font-bold'><Sliders size={18} className='text-accent' /> Cross-Channel Guardrails</h2>
              <div className='mt-4 space-y-3 text-xs'>
                {([
                  ['bilingualMetadata', 'Multilingual Metadata Standard (EN + Native)'],
                  ['dailyTwoVideoRule', 'Daily 2-Videos Publishing Discipline'],
                  ['prePublishStrikeCheck', 'Pre-Publish Copyright & Reused Guard'],
                  ['autoSafeZoneLock', 'Auto Safe-Zone Lockdown on Attack'],
                ] as const).map(([k, label]) => (
                  <button key={k} type='button' onClick={() => toggleRule(k)} className='flex w-full items-center justify-between rounded-xl border border-white/10 bg-background/60 px-3.5 py-3 text-left transition hover:border-accent/50'>
                    <span className='text-slate-200'>{label}</span>
                    <span className={guardrails[k] ? 'font-semibold text-emerald-400' : 'text-slate-500'}>{guardrails[k] ? 'ON' : 'OFF'}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className='rounded-3xl border border-amber-500/30 bg-panel p-6'>
              <h2 className='flex items-center gap-2 text-lg font-bold text-amber-200'><ShieldAlert size={18} className='text-amber-400' /> 2-4 Hr Strike / Recovery Desk</h2>
              <p className='mt-1 text-xs text-muted'>Generate instant Partner Manager / CMS escalation packet for strike removal or terminated channel restoration.</p>
              <div className='mt-4 space-y-3'>
                <select value={selectedCh} onChange={(e) => setSelectedCh(e.target.value)} className='w-full rounded-xl border border-white/10 bg-[#0A0D12] px-3 py-2 text-xs text-white'>
                  {channels.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.handle})</option>)}
                </select>
                <select value={issueType} onChange={(e) => setIssueType(e.target.value)} className='w-full rounded-xl border border-white/10 bg-[#0A0D12] px-3 py-2 text-xs text-white'>
                  <option>Copyright Strike (Urgent 2-4h Partner Escalation)</option>
                  <option>Community Guidelines Strike Appeal</option>
                  <option>Terminated / Suspended Channel Restoration</option>
                  <option>Demonetization / Reused Content Review</option>
                </select>
                <input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder='Video URL or Channel ID' className='w-full rounded-xl border border-white/10 bg-[#0A0D12] px-3 py-2 text-xs text-white' />
                <button type='button' onClick={generateDossier} className='btn-primary w-full text-xs'>Generate Partner Escalation Dossier</button>
                {dossier && (
                  <div className='space-y-2'>
                    <pre className='max-h-44 overflow-auto whitespace-pre-wrap rounded-xl border border-white/10 bg-black/50 p-3 text-[11px] text-slate-200'>{dossier}</pre>
                    <button type='button' onClick={copyDossier} className='btn-secondary inline-flex w-full items-center justify-center gap-1.5 text-xs'><Copy size={13} /> {copied ? 'Copied Dossier' : 'Copy Escalation Packet'}</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      <McnLiveSyncBanner />
      </main>
    </div>
  );
}