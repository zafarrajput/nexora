"use client";

import React, { useEffect, useState } from "react";

interface GrowthOpportunity {
  id: string;
  title: string;
  platform: "YouTube" | "Shorts" | "Facebook";
  hookScore: number;
  retentionLift: string;
  status: "Ready" | "Testing" | "Queued";
  action: string;
}

interface GrowthSnapshot {
  channelHandle: string;
  niche: string;
  avgCtr: string;
  avgRetention: string;
  thirtyDayViews: string;
  viralVelocity: number;
  opportunities: GrowthOpportunity[];
  updatedAt: string;
}

export default function GrowthIntelligencePage() {
  const [channel, setChannel] = useState("@dastaan-e-fatah");
  const [niche, setNiche] = useState("Historical Storytelling & Shorts");
  const [data, setData] = useState<GrowthSnapshot | null>(null);
  const [loading, setLoading] = useState(false);

  async function runAnalysis(targetChannel = channel, targetNiche = niche) {
    setLoading(true);
    try {
      const res = await fetch("/api/growth-intelligence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel: targetChannel, niche: targetNiche })
      });
      const json = await res.json();
      if (json?.data) setData(json.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    runAnalysis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-zinc-800 pb-5">
          <div>
            <p className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">NEXORA // GROWTH INTELLIGENCE</p>
            <h1 className="text-2xl md:text-3xl font-bold mt-1">Retention, CTR & Viral Velocity Lab</h1>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 w-fit">
            Live Engine Ready
          </span>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-zinc-900/70 border border-zinc-800 rounded-xl p-4">
          <input
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            placeholder="Channel handle (e.g. @dastaan-e-fatah)"
            className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
          />
          <input
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            placeholder="Content niche"
            className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
          />
          <button
            onClick={() => runAnalysis(channel, niche)}
            disabled={loading}
            className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-semibold rounded-lg px-4 py-2 text-sm transition"
          >
            {loading ? "Analyzing..." : "Run Growth Scan"}
          </button>
        </section>

        {data && (
          <>
            <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <p className="text-xs text-zinc-400">Avg CTR</p>
                <p className="text-2xl font-bold text-emerald-400 mt-1">{data.avgCtr}</p>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <p className="text-xs text-zinc-400">Avg Retention</p>
                <p className="text-2xl font-bold text-zinc-100 mt-1">{data.avgRetention}</p>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <p className="text-xs text-zinc-400">30-Day Views</p>
                <p className="text-2xl font-bold text-zinc-100 mt-1">{data.thirtyDayViews}</p>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <p className="text-xs text-zinc-400">Viral Velocity</p>
                <p className="text-2xl font-bold text-amber-400 mt-1">{data.viralVelocity}/100</p>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-semibold">Actionable Growth Plays for {data.channelHandle}</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {data.opportunities.map((item) => (
                  <div key={item.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">{item.platform}</span>
                      <span className="text-emerald-400 font-medium">{item.retentionLift}</span>
                    </div>
                    <h3 className="font-semibold text-base">{item.title}</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">{item.action}</p>
                    <div className="pt-2 flex items-center justify-between text-xs text-zinc-400 border-t border-zinc-800/80">
                      <span>Hook Score: {item.hookScore}/100</span>
                      <span className="text-zinc-200">{item.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
