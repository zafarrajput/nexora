'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Share2, Check, Gift, Sparkles, BookOpen } from 'lucide-react';

export default function ViralGrowthBar() {
  const [copied, setCopied] = useState(false);
  const [refUrl, setRefUrl] = useState('');

  useEffect(() => {
    try {
      let code = localStorage.getItem('nexora_ref_code');
      if (!code) {
        code = 'NX' + Math.random().toString(36).substring(2, 7).toUpperCase();
        localStorage.setItem('nexora_ref_code', code);
      }
      setRefUrl(`${window.location.origin}/?ref=${code}`);
    } catch {}
  }, []);

  async function handleShare() {
    const shareText = 'I am using NEXORA — a self-evolving AI workspace for YouTube growth, leads & automated workflows. Try it free:';
    try {
      if (navigator.share) {
        await navigator.share({ title: 'NEXORA AI', text: shareText, url: refUrl });
        return;
      }
    } catch {}
    try {
      await navigator.clipboard.writeText(`${shareText} ${refUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  }

  return (
    <div className="mx-auto my-4 flex max-w-6xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-emerald-950/40 via-zinc-900/90 to-zinc-900/90 px-4 py-3 text-xs text-zinc-200">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
          <Gift className="h-4 w-4" />
        </span>
        <div>
          <span className="font-semibold text-white">Invite & Unlock Extra Runs:</span>{' '}
          <span className="text-zinc-400">Share NEXORA to unlock bonus daily AI generations.</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/guides"
          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1.5 font-medium text-zinc-200 transition hover:bg-zinc-800"
        >
          <BookOpen className="h-3.5 w-3.5 text-emerald-400" /> AI Guides
        </Link>
        <Link
          href="/pricing"
          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1.5 font-medium text-zinc-200 transition hover:bg-zinc-800"
        >
          <Sparkles className="h-3.5 w-3.5 text-blue-400" /> Pricing
        </Link>
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-1.5 font-semibold text-zinc-950 transition hover:bg-emerald-400"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
          {copied ? 'Invite Link Copied!' : 'Share & Earn'}
        </button>
      </div>
    </div>
  );
}
