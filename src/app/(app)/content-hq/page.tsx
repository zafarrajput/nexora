"use client";

import React, { useState } from "react";

type ChannelPreset = "dastaan-e-fatah" | "v-toon" | "custom";

interface SceneItem {
  scene: number;
  timecode: string;
  visual: string;
  voiceover: string;
  overlay: string;
}

interface GeneratedPackage {
  title: string;
  scenes: SceneItem[];
  renderStatus: "preview-ready" | "rendering" | "rendered";
  videoUrl?: string;
  note: string;
}

const PRESETS: Record<ChannelPreset, { label: string; defaultTopic: string; styleRule: string }> = {
  "dastaan-e-fatah": {
    label: "Dastaan-e-Fatah (@dastaan-e-fatah)",
    defaultTopic: "The Untold Siege Strategy of Jaisalmer Desert Fortress",
    styleRule: "Photorealistic live-action 35mm cinema, zero CGI/cartoon look, vocal-only documentary pacing.",
  },
  "v-toon": {
    label: "V Toon Cartoons",
    defaultTopic: "When the Village Barber Claims He Trained Royal Soldiers",
    styleRule: "Fast comedic timing, expressive reaction framing, 30s loop.",
  },
  custom: {
    label: "Custom Niche",
    defaultTopic: "How One Forgotten Decision Changed History Forever",
    styleRule: "Immediate curiosity hook in first 2 seconds.",
  },
};

export default function ContentHQPage() {
  const [activeTab, setActiveTab] = useState<"video" | "solver">("video");
  const [preset, setPreset] = useState<ChannelPreset>("dastaan-e-fatah");
  const [topic, setTopic] = useState<string>(PRESETS["dastaan-e-fatah"].defaultTopic);
  const [duration, setDuration] = useState<"30s" | "45s" | "60s">("45s");
  const [isGenerating, setIsGenerating] = useState(false);
  const [pkg, setPkg] = useState<GeneratedPackage | null>(null);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);

  const [problemInput, setProblemInput] = useState("");
  const [isSolving, setIsSolving] = useState(false);
  const [solution, setSolution] = useState<{
    cause: string;
    fixSteps: string[];
    command?: string;
  } | null>(null);

  const handlePresetChange = (next: ChannelPreset) => {
    setPreset(next);
    setTopic(PRESETS[next].defaultTopic);
  };

  const handleOneClickVideo = async () => {
    const cleanTopic = topic.trim() || PRESETS[preset].defaultTopic;
    setIsGenerating(true);
    setActiveSceneIdx(0);

    const isHistorical = preset === "dastaan-e-fatah";
    const scenes: SceneItem[] = isHistorical
      ? [
          {
            scene: 1,
            timecode: "00:00:00:00 - 00:00:04:00",
            visual: "Low-angle wide shot of sandstone desert fort walls at dusk, live-action grain.",
            voiceover: `Most armies brought siege towers for ${cleanTopic}—but one hidden flaw decided dawn.`,
            overlay: "THE FLAW INSIDE",
          },
          {
            scene: 2,
            timecode: "00:00:04:00 - 00:00:20:00",
            visual: "Close-up of commander studying map by oil lamp, no background music.",
            voiceover: "Scouts tracked the underground water cisterns feeding the garrison.",
            overlay: "FOLLOW THE WATER",
          },
          {
            scene: 3,
            timecode: "00:00:20:00 - 00:00:45:00",
            visual: "Night ridge march, torches out, heavy fort gates opening at sunrise.",
            voiceover: "Without firing a single arrow, the fortress surrendered in forty-eight hours.",
            overlay: "ZERO ARROWS",
          },
        ]
      : [
          {
            scene: 1,
            timecode: "00:00:00:00 - 00:00:04:00",
            visual: "High-contrast shock reaction frame, instant hook.",
            voiceover: `Nobody believed ${cleanTopic}—until the first test went wrong.`,
            overlay: "WAIT FOR IT...",
          },
          {
            scene: 2,
            timecode: "00:00:04:00 - 00:00:30:00",
            visual: "Fast comedic cut escalating to punchline loop.",
            voiceover: "Every rule said stop, yet he doubled down in front of everyone.",
            overlay: "BIG MISTAKE",
          },
        ];

    const draft: GeneratedPackage = {
      title: cleanTopic,
      scenes,
      renderStatus: "preview-ready",
      note: `${PRESETS[preset].styleRule} (${duration})`,
    };

    try {
      const res = await fetch("/api/content-hq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "one-click-video", preset, topic: cleanTopic, duration }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.videoUrl) {
          draft.renderStatus = "rendered";
          draft.videoUrl = data.videoUrl;
        } else if (data?.jobId) {
          draft.renderStatus = "rendering";
        }
      }
    } catch {
      // Offline/preview fallback
    }

    setPkg(draft);
    setIsGenerating(false);
  };

  const handleOneClickSolve = async () => {
    const raw = problemInput.trim();
    if (!raw) return;
    setIsSolving(true);

    try {
      const res = await fetch("/api/content-hq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "solve", error: raw }),
      });
      if (res.ok) {
        const data = await res.json();
        setSolution({
          cause: data.cause,
          fixSteps: data.fixSteps || [],
          command: data.command,
        });
      }
    } finally {
      setIsSolving(false);
    }
  };

  const currentScene = pkg?.scenes[activeSceneIdx];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-zinc-800 pb-5">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">
              NEXORA — One-Click Studio & Problem Solver
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              WhatsApp & YouTube optional. Instant preview & 1-click solver always active.
            </p>
          </div>
          <div className="inline-flex rounded-xl bg-zinc-900 p-1 border border-zinc-800">
            <button
              onClick={() => setActiveTab("video")}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                activeTab === "video" ? "bg-amber-500 text-zinc-950 font-semibold" : "text-zinc-300"
              }`}
            >
              1-Click Video
            </button>
            <button
              onClick={() => setActiveTab("solver")}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                activeTab === "solver" ? "bg-amber-500 text-zinc-950 font-semibold" : "text-zinc-300"
              }`}
            >
              Problem Solver
            </button>
          </div>
        </div>

        {activeTab === "video" ? (
          <div className="space-y-6">
            <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <select
                  value={preset}
                  onChange={(e) => handlePresetChange(e.target.value as ChannelPreset)}
                  className="rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2.5 text-sm text-white"
                >
                  <option value="dastaan-e-fatah">Dastaan-e-Fatah</option>
                  <option value="v-toon">V Toon Cartoons</option>
                  <option value="custom">Custom Niche</option>
                </select>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value as "30s" | "45s" | "60s")}
                  className="rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2.5 text-sm text-white"
                >
                  <option value="30s">30s Short</option>
                  <option value="45s">45s Short</option>
                  <option value="60s">60s Short</option>
                </select>
                <button
                  onClick={handleOneClickVideo}
                  disabled={isGenerating}
                  className="rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-2.5 px-4 text-sm"
                >
                  {isGenerating ? "Building..." : "1-Click Generate & Preview"}
                </button>
              </div>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            {pkg && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 flex flex-col items-center">
                  <div className="w-full max-w-[300px] aspect-[9/16] rounded-3xl bg-zinc-900 border-2 border-zinc-700 p-5 flex flex-col justify-between">
                    <span className="text-[11px] text-emerald-300">
                      {pkg.renderStatus.toUpperCase()} • {currentScene?.timecode}
                    </span>
                    {pkg.videoUrl ? (
                      <video src={pkg.videoUrl} controls className="w-full h-full object-cover rounded-xl my-2" />
                    ) : (
                      <div className="my-auto text-center space-y-3">
                        <div className="inline-block px-3 py-1 rounded bg-amber-500 text-zinc-950 font-extrabold text-xs">
                          {currentScene?.overlay}
                        </div>
                        <p className="text-xs text-zinc-300">{currentScene?.visual}</p>
                      </div>
                    )}
                    <p className="text-xs text-zinc-100 bg-black/60 p-3 rounded-xl">
                      {currentScene?.voiceover}
                    </p>
                  </div>
                  <div className="flex gap-2 mt-3">
                    {pkg.scenes.map((s, idx) => (
                      <button
                        key={s.scene}
                        onClick={() => setActiveSceneIdx(idx)}
                        className={`px-3 py-1 rounded text-xs ${
                          activeSceneIdx === idx ? "bg-amber-500 text-zinc-950 font-bold" : "bg-zinc-900 text-zinc-300"
                        }`}
                      >
                        Scene {s.scene}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7 rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-3">
                  <h2 className="text-lg font-bold text-white">{pkg.title}</h2>
                  <p className="text-xs text-amber-400">{pkg.note}</p>
                  {pkg.scenes.map((s, idx) => (
                    <div
                      key={s.scene}
                      onClick={() => setActiveSceneIdx(idx)}
                      className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 cursor-pointer"
                    >
                      <div className="text-xs text-zinc-400">{s.timecode} • {s.overlay}</div>
                      <div className="text-xs text-zinc-300 mt-1">{s.visual}</div>
                      <div className="text-sm text-amber-300 mt-1">{s.voiceover}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-4">
            <textarea
              rows={4}
              value={problemInput}
              onChange={(e) => setProblemInput(e.target.value)}
              placeholder="Paste any error, Meta lock, build failure, or render issue..."
              className="w-full rounded-xl bg-zinc-950 border border-zinc-700 p-3.5 text-sm text-white"
            />
            <button
              onClick={handleOneClickSolve}
              disabled={isSolving || !problemInput.trim()}
              className="rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-2.5 px-5 text-sm"
            >
              {isSolving ? "Solving..." : "1-Click Solve"}
            </button>

            {solution && (
              <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-2">
                <p className="text-sm text-rose-300">Cause: {solution.cause}</p>
                <ol className="list-decimal list-inside text-sm text-zinc-200 space-y-1">
                  {solution.fixSteps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
                {solution.command && (
                  <code className="block rounded bg-zinc-900 p-2 text-xs text-amber-300">
                    {solution.command}
                  </code>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
