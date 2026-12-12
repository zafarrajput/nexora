"use client";

import React, { useState } from "react";
import VoiceSearchBar from "@/components/VoiceSearchBar";

interface IntelPayload {
  analysis: {
    channelHandle: string;
    niche: string;
    detectedStyle: string;
    dataSource: "live-harvest" | "seed-fallback";
    competitors: { title: string; views: number; hookType: string; retentionScore: number }[];
    winningBook: { title: string; hook: string; angle: string; payoutEstimate: string; whyItWins: string };
    scenes: { scene: number; timecode: string; visual: string; voiceover: string; overlay: string }[];
  };
  renderStatus: "preview-ready" | "rendering" | "rendered";
  videoUrl?: string | null;
  jobId?: string | null;
}

export default function ContentHQPage() {
  const [channelHandle, setChannelHandle] = useState("@dastaan-e-fatah");
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState("45s");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<IntelPayload | null>(null);
  const [sceneIdx, setSceneIdx] = useState(0);

  const [errorText, setErrorText] = useState("");
  const [fix, setFix] = useState<{ cause: string; fixSteps: string[]; command?: string } | null>(null);

  const runAutoPipeline = async () => {
    setLoading(true);
    setSceneIdx(0);
    try {
      const res = await fetch("/api/content-hq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "auto-channel-video", channelHandle, topic, duration }),
      });
      if (res.ok) {
        const data = await res.json();
        setResult(data);
      }
    } finally {
      setLoading(false);
    }
  };

  const runSolver = async () => {
    if (!errorText.trim()) return;
    const res = await fetch("/api/content-hq", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "solve", error: errorText }),
    });
    if (res.ok) setFix(await res.json());
  };

  const currentScene = result?.analysis.scenes[sceneIdx];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8 space-y-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <VoiceSearchBar />
        <div className="border-b border-zinc-800 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white">NEXORA Auto Channel & Competitor Studio</h1>
            <p className="text-xs text-zinc-400">
              Analyzes channel & competitors, picks winning book/hook, builds scenes, triggers render if worker is wired.
            </p>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-zinc-900 border border-zinc-700 text-amber-300">
            Source: {result?.analysis.dataSource || "ready"}
          </span>
        </div>

        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            value={channelHandle}
            onChange={(e) => setChannelHandle(e.target.value)}
            placeholder="@dastaan-e-fatah or V Toon"
            className="rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2.5 text-sm"
          />
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Optional override (leave blank for auto)"
            className="rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2.5 text-sm"
          />
          <select
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className="rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2.5 text-sm"
          >
            <option value="30s">30s Short</option>
            <option value="45s">45s Short</option>
            <option value="60s">60s Short</option>
          </select>
          <button
            onClick={runAutoPipeline}
            disabled={loading}
            className="rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-4 py-2.5 text-sm"
          >
            {loading ? "Analyzing & Building..." : "1-Click Auto Channel Video"}
          </button>
        </div>

        {result && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 space-y-2">
                <div className="text-xs text-amber-400 font-semibold">PICKED BOOK & PAYOUT BRIEF</div>
                <div className="text-base font-bold text-white">{result.analysis.winningBook.title}</div>
                <p className="text-xs text-zinc-300">{result.analysis.winningBook.hook}</p>
                <p className="text-xs text-emerald-300">{result.analysis.winningBook.payoutEstimate}</p>
                <p className="text-[11px] text-zinc-400">{result.analysis.winningBook.whyItWins}</p>
              </div>

              <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 space-y-2">
                <div className="text-xs text-zinc-400 font-semibold">COMPETITOR BENCHMARKS</div>
                {result.analysis.competitors.map((c, i) => (
                  <div key={i} className="text-xs bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 flex justify-between gap-2">
                    <span className="text-zinc-200">{c.title}</span>
                    <span className="text-amber-300 shrink-0">{c.retentionScore}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-emerald-400 font-semibold uppercase">{result.renderStatus}</span>
                <span className="text-zinc-400">{currentScene?.timecode}</span>
              </div>

              {result.videoUrl ? (
                <video src={result.videoUrl} controls className="w-full rounded-xl max-h-80 object-cover" />
              ) : (
                <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-2">
                  <div className="inline-block px-2.5 py-1 rounded bg-amber-500 text-zinc-950 font-bold text-xs">
                    {currentScene?.overlay}
                  </div>
                  <p className="text-xs text-zinc-300">{currentScene?.visual}</p>
                  <p className="text-sm text-white font-medium">“{currentScene?.voiceover}”</p>
                </div>
              )}

              <div className="flex gap-2">
                {result.analysis.scenes.map((s, i) => (
                  <button
                    key={s.scene}
                    onClick={() => setSceneIdx(i)}
                    className={`px-3 py-1.5 rounded-lg text-xs ${
                      sceneIdx === i ? "bg-amber-500 text-zinc-950 font-bold" : "bg-zinc-950 text-zinc-300 border border-zinc-800"
                    }`}
                  >
                    Scene {s.scene}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
          <div className="text-sm font-bold text-white">1-Click Problem Solver</div>
          <div className="flex flex-col md:flex-row gap-3">
            <input
              value={errorText}
              onChange={(e) => setErrorText(e.target.value)}
              placeholder="Paste any blocker or error..."
              className="flex-1 rounded-xl bg-zinc-950 border border-zinc-700 px-3.5 py-2.5 text-sm"
            />
            <button
              onClick={runSolver}
              className="rounded-xl bg-zinc-800 hover:bg-zinc-700 px-4 py-2.5 text-sm font-semibold"
            >
              Solve Now
            </button>
          </div>
          {fix && (
            <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3.5 text-xs space-y-1">
              <div className="text-rose-300 font-semibold">{fix.cause}</div>
              {fix.fixSteps.map((st, idx) => (
                <div key={idx} className="text-zinc-300">• {st}</div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
