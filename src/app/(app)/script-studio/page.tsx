'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Copy, Download, Sparkles, Languages } from 'lucide-react';

type ScriptResult = {
  englishHooks: string[];
  urduHooks: string[];
  script: string;
  source: string;
};

export default function ScriptStudioPage() {
  const [topic, setTopic] = useState('Why most creators lose viewers in the first 3 seconds');
  const [format, setFormat] = useState('YouTube Short (30-45s)');
  const [tone, setTone] = useState('Dramatic & Direct');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [result, setResult] = useState<ScriptResult | null>(null);

  const buildFallback = () => {
    const clean = topic.trim() || 'Creator Hook';
    const englishHooks = [
      `Stop scrolling — ${clean} changes everything you thought you knew.`,
      `Nobody talks about this, yet ${clean} decides who actually grows.`,
      `In 30 seconds, here is the real truth about ${clean}.`,
    ];
    const urduHooks = [
      `رکیں! ${clean} کے بارے میں یہ بات آپ کو پہلے کسی نے نہیں بتائی۔`,
      `زیادہ تر لوگ یہیں مار کھاتے ہیں — ${clean} کا اصل راز سنیں۔`,
      `صرف 30 سیکنڈ میں سمجھیں کہ ${clean} کیوں اتنا اہم ہے۔`,
    ];
    const script = [
      `[0:00-0:03 HOOK - EN] ${englishHooks[0]}`,
      `[0:00-0:03 HOOK - UR] ${urduHooks[0]}`,
      `[0:03-0:18 SETUP] Break down ${clean} into one sharp contrast: what people assume vs. what actually holds retention.`,
      `[0:18-0:33 PAYOFF] Give one concrete example, cut fluff, and land the takeaway with a clean visual shift.`,
      `[0:33-0:40 CTA] Ask one focused question or point viewers to the next part.`,
    ].join('\n\n');

    return {
      englishHooks,
      urduHooks,
      script,
      source: 'local-structured-fallback',
    };
  };

  const generateScript = async (e: FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setLoading(true);
    setErrorMsg('');

    const prompt = [
      'You are Script Studio inside NEXORA.',
      `Topic: ${topic.trim()}`,
      `Format: ${format}`,
      `Tone: ${tone}`,
      'Return strictly JSON with keys: englishHooks (array of 3 hooks), urduHooks (array of 3 natural Urdu hooks), script (structured short/long script with timestamps).',
    ].join('\n');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt, mode: 'script-studio' }),
      });
      const data = await res.json().catch(() => null);
      const rawText = typeof data?.reply === 'string' ? data.reply : typeof data?.text === 'string' ? data.text : '';

      if (!res.ok) {
        setResult(buildFallback());
        setErrorMsg(data?.error || `API returned HTTP ${res.status}; showing local structured draft.`);
        return;
      }

      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]) as Partial<ScriptResult>;
        if (Array.isArray(parsed.englishHooks) && Array.isArray(parsed.urduHooks) && typeof parsed.script === 'string') {
          setResult({
            englishHooks: parsed.englishHooks.slice(0, 5),
            urduHooks: parsed.urduHooks.slice(0, 5),
            script: parsed.script,
            source: 'api/chat',
          });
          return;
        }
      }

      const fallback = buildFallback();
      setResult({
        ...fallback,
        script: rawText.trim() || fallback.script,
        source: 'api/chat (text)',
      });
    } catch {
      setResult(buildFallback());
      setErrorMsg('Network issue on /api/chat; generated a local structured draft.');
    } finally {
      setLoading(false);
    }
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1600);
    } catch {
      setErrorMsg('Clipboard copy failed in this browser.');
    }
  };

  const downloadScript = () => {
    if (!result) return;
    const content = [
      `# Script Studio — ${topic}`,
      `Format: ${format} | Tone: ${tone} | Source: ${result.source}`,
      '',
      '## English Hooks',
      ...result.englishHooks.map((h, i) => `${i + 1}. ${h}`),
      '',
      '## Urdu Hooks',
      ...result.urduHooks.map((h, i) => `${i + 1}. ${h}`),
      '',
      '## Script',
      result.script,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nexora-script-studio.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-[#05070d] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs text-violet-200">
              <Languages className="h-3.5 w-3.5" /> 01 · Script Studio · English + Urdu Hooks
            </div>
            <h1 className="mt-2 text-2xl font-semibold text-white">Script Studio</h1>
            <p className="mt-1 text-sm text-slate-400">Generate bilingual hooks, retention beats, and exportable scripts.</p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
        </div>

        <form onSubmit={generateScript} className="space-y-4 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5">
          <div>
            <label className="mb-1.5 block text-xs text-slate-300" htmlFor="ss-topic">Topic / Angle</label>
            <input
              id="ss-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#060912] px-3.5 py-2.5 text-sm text-white"
              required
            />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs text-slate-300" htmlFor="ss-format">Format</label>
              <select
                id="ss-format"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#060912] px-3 py-2.5 text-sm text-white"
              >
                <option>YouTube Short (30-45s)</option>
                <option>Historical Drama Short</option>
                <option>YouTube Long-Form (7-10m)</option>
                <option>Voiceover Explainer</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-slate-300" htmlFor="ss-tone">Tone</label>
              <select
                id="ss-tone"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#060912] px-3 py-2.5 text-sm text-white"
              >
                <option>Dramatic &amp; Direct</option>
                <option>Documentary Authority</option>
                <option>Fast Retention / MrBeast-style</option>
                <option>Conversational Urdu/English</option>
              </select>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-400 disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" /> {loading ? 'Generating...' : 'Generate Hooks & Script'}
            </button>
            {result && (
              <button
                type="button"
                onClick={downloadScript}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-medium text-white hover:bg-white/10"
              >
                <Download className="h-4 w-4" /> Export .MD
              </button>
            )}
          </div>
        </form>

        {errorMsg && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-950/50 px-4 py-3 text-xs text-amber-200" role="alert">
            {errorMsg}
          </div>
        )}

        {result && (
          <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-2xl border border-white/10 bg-[#090d18]/90 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">English Hooks</h2>
                <button
                  type="button"
                  onClick={() => copyText('en', result.englishHooks.join('\n'))}
                  className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white"
                >
                  {copiedKey === 'en' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === 'en' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <ul className="space-y-2 text-sm text-slate-200">
                {result.englishHooks.map((h, i) => (
                  <li key={i} className="rounded-xl border border-white/10 bg-[#060912] p-3">{h}</li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#090d18]/90 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Urdu Hooks</h2>
                <button
                  type="button"
                  onClick={() => copyText('ur', result.urduHooks.join('\n'))}
                  className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white"
                >
                  {copiedKey === 'ur' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === 'ur' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <ul className="space-y-2 text-sm text-emerald-100" dir="rtl">
                {result.urduHooks.map((h, i) => (
                  <li key={i} className="rounded-xl border border-white/10 bg-[#060912] p-3 text-right">{h}</li>
                ))}
              </ul>
            </section>

            <section className="md:col-span-2 rounded-2xl border border-white/10 bg-[#090d18]/90 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Structured Script ({result.source})</h2>
                <button
                  type="button"
                  onClick={() => copyText('sc', result.script)}
                  className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white"
                >
                  {copiedKey === 'sc' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === 'sc' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="whitespace-pre-wrap rounded-xl border border-white/10 bg-[#060912] p-4 text-xs text-slate-200">{result.script}</pre>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
