import React from 'react';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import AdSenseUnit from '@/components/AdSenseUnit';

export const metadata = {
  title: 'AI Growth Guides & Live Search Intelligence | NEXORA',
  description: 'Data-backed YouTube Shorts hooks, B2B lead generation playbooks, and real-time global creator trends updated autonomously by NEXORA.',
};

export const revalidate = 1800;

interface MemoryRow {
  service_key: string;
  topic_key: string;
  learned_summary: string;
  quality_score: number;
  hit_count: number;
}

export default async function GuidesPage() {
  let blocks: MemoryRow[] = [];
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    if (url && key) {
      const db = createClient(url, key, { auth: { persistSession: false } });
      const { data } = await db
        .from('nexora_self_memory')
        .select('service_key, topic_key, learned_summary, quality_score, hit_count')
        .order('quality_score', { ascending: false })
        .limit(36);
      if (data) blocks = data as MemoryRow[];
    }
  } catch {}

  return (
    <main className="min-h-screen bg-[#0a0a0c] px-4 py-14 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
          <div>
            <Link href="/" className="text-xs font-medium text-emerald-400 hover:underline">
              &larr; Back to NEXORA
            </Link>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">AI Creator & B2B Growth Intelligence</h1>
            <p className="mt-1 text-sm text-zinc-400">
              Autonomously updated playbooks, viral retention hooks, and live market trends powered by NEXORA Brain.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/pricing" className="rounded-full border border-zinc-700 px-4 py-2 text-xs font-semibold hover:bg-zinc-800">
              Pricing Plans
            </Link>
            <Link href="/dashboard" className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400">
              Launch AI Tools
            </Link>
          </div>
        </div>

        <AdSenseUnit slotId="1122334455" />

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {blocks.map((item, idx) => (
            <article key={`${item.service_key}-${item.topic_key}-${idx}`} className="rounded-2xl border border-zinc-800/90 bg-[#121216] p-5">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-emerald-400">
                <span>{item.service_key}</span>
                <span className="text-zinc-500">Score {Number(item.quality_score || 90).toFixed(1)}</span>
              </div>
              <h2 className="mt-2 text-base font-bold capitalize text-white">{item.topic_key}</h2>
              <p className="mt-2 text-xs leading-relaxed text-zinc-300">{item.learned_summary}</p>
              <div className="mt-4 flex items-center justify-between border-t border-zinc-800/70 pt-3 text-[11px] text-zinc-500">
                <span>{item.hit_count || 1}+ verified signals</span>
                <Link href="/dashboard" className="font-medium text-emerald-400 hover:underline">
                  Run in NEXORA &rarr;
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
