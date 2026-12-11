'use client';
import React, { useEffect, useState } from 'react';
import { Sparkles, RefreshCw, Copy, Check } from 'lucide-react';

interface ChannelRef {
  id: string;
  name: string;
  handle: string;
  schedule?: string;
}

const DEFAULT_CHANNELS: ChannelRef[] = [
  { id: 'dastaan', name: 'Dastaan-e-Fatah', handle: '@DastaanEFatah', schedule: '2 videos/day (19:00 PKT)' },
  { id: 'vtoon', name: 'V Toon Cartoons', handle: '@VToonCartoons', schedule: '2 videos/day (20:30 PKT)' },
];

export function ContentStudioView() {
  const [channels, setChannels] = useState<ChannelRef[]>(DEFAULT_CHANNELS);
  const [selectedId, setSelectedId] = useState('dastaan');
  const [topic, setTopic] = useState('');
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/mcn?_t=${Date.now()}`, { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' } })
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.channels) && d.channels.length) {
          setChannels(d.channels);
          setSelectedId(d.channels[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const active = channels.find((c) => c.id === selectedId) || channels[0];

  const generatePack = () => {
    const t = topic.trim() || (active?.name === 'V Toon Cartoons' ? 'Market comedy with purple baby dragon' : 'Historical betrayal & comeback');
    const pack = [
      `CHANNEL: ${active?.name} (${active?.handle})`,
      `SLOT: ${active?.schedule || '2 videos/day'}`,
      `HOOK (EN + UR): "${t}" — Wait till the 0:08 twist | Aakhri 5 second miss mat karna.`,
      `TITLE: ${t} | Bilingual Shorts Pack`,
      `SHOTS: 00:00-00:04 Hook | 00:04-00:22 Escalation | 00:22-00:35 Payoff + CTA`,
    ].join('\n');
    setOutput(pack);
  };

  const copyPack = () => {
    if (!output) return;
    navigator.clipboard?.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-5 rounded-3xl border border-line bg-panel p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Sparkles size={18} className="text-accent" /> NEXORA Content Studio (Live MCN Sync)
        </h2>
        <button type="button" onClick={generatePack} className="btn-primary inline-flex items-center gap-1.5 text-xs">
          <RefreshCw size={13} /> Generate Daily Pack
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#0A0D12] px-3 py-2 text-xs text-white"
        >
          {channels.map((c) => (
            <option key={c.id} value={c.id}>{c.name} ({c.handle})</option>
          ))}
        </select>
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Video hook / episode angle..."
          className="rounded-xl border border-white/10 bg-[#0A0D12] px-3 py-2 text-xs text-white"
        />
      </div>
      {output && (
        <div className="space-y-2">
          <pre className="whitespace-pre-wrap rounded-2xl border border-white/10 bg-black/50 p-4 text-xs text-slate-200">{output}</pre>
          <button type="button" onClick={copyPack} className="btn-secondary inline-flex items-center gap-1.5 text-xs">
            {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? 'Copied' : 'Copy Pack'}
          </button>
        </div>
      )}
    </div>
  );
}
