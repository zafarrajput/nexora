"use client";

import React, { useState } from "react";

interface IntelPayload {
  ok?: boolean;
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

interface SolverPayload {
  ok?: boolean;
  skipped?: boolean;
  status?: number;
  cause: string;
  fixSteps: string[];
  command?: string;
}

export default function ContentHQPage() {
  const [channelHandle, setChannelHandle] = useState("");
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState("45s");
  const [loading, setLoading] = useState(false);
  const [solving, setSolving] = useState(false);
  const [result, setResult] = useState<IntelPayload | null>(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [uiError, setUiError] = useState("");

  const [errorText, setErrorText] = useState("");
  const [fix, setFix] = useState<SolverPayload | null>(null);

  const runAutoPipeline = async () => {
    setLoading(true);
    setSceneIdx(0);
    setUiError("");
    try {
      const res = await fetch("/api/content-hq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "auto-channel-video", channelHandle, topic, duration }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok || !data?.analysis) {
        setUiError(data?.error || `Content HQ request failed (HTTP ${res.status}).`);
        return;
      }
      setResult(data);
    } catch {
      setUiError("Network error while contacting /api/content-hq.");
    } finally {
      setLoading(false);
    }
  };

  const runSolver = async () => {
    if (!errorText.trim()) {
      setUiError("Please paste an error or blocker before running Solve Now.");
      return;
    }
    setSolving(true);
    setUiError("");
    try {
      const res = await fetch("/api/content-hq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "solve", error: errorText }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setUiError(data?.error || `Solver request failed (HTTP ${res.status}).`);
        return;
      }
      setFix(data);
    } catch {
      setUiError("Network error while running solver.");
    } finally {
      setSolving(false);
    }
  };

  const scenes = result?.analysis.scenes ?? [];
  const safeIdx = scenes.length > 0 ? Math.min(sceneIdx, scenes.length - 1) : 0;
  const currentScene = scenes[safeIdx];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8 space-y-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="border-b border-zinc-800 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white">NEXORA Auto Channel &amp; Competitor Studio</h1>
            <p className="text-xs text-zinc-400">
              Analyzes channel &amp; competitors, picks winning book/hook, builds scenes, triggers render if worker is wired.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {result?.analysis.niche && (
              <span className="text-xs px-3 py-1 rounded-full bg-zinc-900 border border-zinc-700 text-zinc-200">
                {result.analysis.niche}
              </span>
            )}
            <span className="text-xs px-3 py-1 rounded-full bg-zinc-900 border border-zinc-700 text-amber-300">
              Source: {result?.analysis.dataSource || "ready"}
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            value={channelHandle}
            onChange={(e) => setChannelHandle(e.target.value)}
            placeholder="@yourchannel (any niche: tech, news, vlog, history)"
            className="rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2.5 text-sm"
          />
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Niche / topic / language hint (leave blank to auto-detect)"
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
            className="rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-zinc-950 font-bold px-4 py-2.5 text-sm"
          >
            {loading ? "Analyzing & Building..." : "1-Click Auto Channel Video"}
          </button>
        </div>

        {uiError && (
          <div className="rounded-xl bg-rose-950/60 border border-rose-700 px-4 py-3 text-xs text-rose-200">
            {uiError}
          </div>
        )}

        {result && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 space-y-2">
                <div className="text-xs text-amber-400 font-semibold">PICKED BOOK &amp; PAYOUT BRIEF</div>
                <div className="text-base font-bold text-white">{result.analysis.winningBook.title}</div>
                <p className="text-xs text-zinc-300">{result.analysis.winningBook.hook}</p>
                <p className="text-xs text-emerald-300">{result.analysis.winningBook.payoutEstimate}</p>
                <p className="text-[11px] text-zinc-400">{result.analysis.winningBook.whyItWins}</p>
                <div className="pt-1 text-[11px] text-zinc-400">
                  Style: <span className="text-zinc-200">{result.analysis.detectedStyle}</span>
                </div>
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
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400 font-semibold uppercase">{result.renderStatus}</span>
                  {result.jobId && (
                    <span className="text-zinc-400 font-mono">Job: {result.jobId}</span>
                  )}
                </div>
                <span className="text-zinc-400">{currentScene?.timecode || "No scene"}</span>
              </div>

              {result.videoUrl ? (
                <video src={result.videoUrl} controls className="w-full rounded-xl max-h-80 object-cover" />
              ) : currentScene ? (
                <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-2">
                  <div className="inline-block px-2.5 py-1 rounded bg-amber-500 text-zinc-950 font-bold text-xs">
                    {currentScene.overlay}
                  </div>
                  <p className="text-xs text-zinc-300">{currentScene.visual}</p>
                  <p className="text-sm text-white font-medium">“{currentScene.voiceover}”</p>
                </div>
              ) : (
                <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 text-xs text-zinc-400">
                  No scene payload returned.
                </div>
              )}

              {scenes.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {scenes.map((s, i) => (
                    <button
                      key={s.scene}
                      onClick={() => setSceneIdx(i)}
                      className={`px-3 py-1.5 rounded-lg text-xs ${
                        safeIdx === i
                          ? "bg-amber-500 text-zinc-950 font-bold"
                          : "bg-zinc-950 text-zinc-300 border border-zinc-800"
                      }`}
                    >
                      Scene {s.scene}
                    </button>
                  ))}
                </div>
              )}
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
              disabled={solving}
              className="rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold"
            >
              {solving ? "Solving..." : "Solve Now"}
            </button>
          </div>
          {fix && (
            <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3.5 text-xs space-y-1.5">
              <div className="text-rose-300 font-semibold">{fix.cause}</div>
              {fix.fixSteps.map((st, idx) => (
                <div key={idx} className="text-zinc-300">• {st}</div>
              ))}
              {fix.command && (
                <pre className="mt-2 rounded-lg bg-zinc-900 border border-zinc-800 p-2.5 text-[11px] text-amber-300 overflow-x-auto">
                  {fix.command}
                </pre>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

