export interface CompetitorVideo {
  title: string;
  views: number;
  hookType: string;
  durationSec: number;
  retentionScore: number;
}

export interface ChannelAnalysisResult {
  channelHandle: string;
  niche: string;
  detectedStyle: string;
  competitors: CompetitorVideo[];
  winningBook: {
    title: string;
    hook: string;
    angle: string;
    payoutEstimate: string;
    whyItWins: string;
  };
  scenes: {
    scene: number;
    timecode: string;
    visual: string;
    voiceover: string;
    overlay: string;
  }[];
  dataSource: "live-harvest" | "seed-fallback";
}

const DEFAULT_SEED_BY_HANDLE: Record<string, ChannelAnalysisResult> = {
  "dastaan-e-fatah": {
    channelHandle: "@dastaan-e-fatah",
    niche: "Historical Warfare & Desert Fortresses",
    detectedStyle: "Photorealistic live-action 35mm cinema, zero CGI/cartoon look, vocal-only documentary pacing",
    dataSource: "seed-fallback",
    competitors: [
      { title: "How 400 Defenders Held a Desert Gate", views: 1420000, hookType: "Counter-intuitive math", durationSec: 44, retentionScore: 91 },
      { title: "The Supply Route Nobody Guarded", views: 980000, hookType: "Hidden flaw reveal", durationSec: 38, retentionScore: 88 },
      { title: "Why the Siege Towers Burned Before Dawn", views: 760000, hookType: "Immediate consequence", durationSec: 49, retentionScore: 85 },
    ],
    winningBook: {
      title: "Book of Silent Sieges: The Cistern Betrayal",
      hook: "Most armies brought siege towers to break the walls—this one cut the water before sunrise.",
      angle: "Expose the hidden logistical flaw that defeated a numerically superior force.",
      payoutEstimate: "High RPM tier (Historical Shorts + Retention 88%+)",
      whyItWins: "Combines verified desert-fortress curiosity with zero-fluff 3-second opening.",
    },
    scenes: [
      { scene: 1, timecode: "00:00:00:00 - 00:00:04:00", visual: "Low-angle wide shot of sandstone fortress walls at dusk, dust across stone ramparts.", voiceover: "Most armies brought siege towers to break the walls—this one cut the water before sunrise.", overlay: "THE HIDDEN FLAW" },
      { scene: 2, timecode: "00:00:04:00 - 00:00:22:00", visual: "Close-up of commander inspecting map by oil lamp, no background music, pure vocal focus.", voiceover: "Scouts mapped the underground cisterns feeding the garrison and shut them down in silence.", overlay: "NO ARROWS FIRED" },
      { scene: 3, timecode: "00:00:22:00 - 00:00:45:00", visual: "Heavy wooden gates swinging open at sunrise, golden desert light.", voiceover: "Forty-eight hours later, the gates opened without a single clash at the main breach.", overlay: "SURRENDER AT DAWN" },
    ],
  },
  "v-toon": {
    channelHandle: "V Toon Cartoons",
    niche: "High-Retention Comedy Shorts",
    detectedStyle: "Fast comedic timing, shock framing, 3-word overlays",
    dataSource: "seed-fallback",
    competitors: [
      { title: "The Guard Who Promoted Himself", views: 2100000, hookType: "Status reversal", durationSec: 29, retentionScore: 93 },
      { title: "Never Trust a 5-Second Plan", views: 1540000, hookType: "Instant failure", durationSec: 31, retentionScore: 89 },
    ],
    winningBook: {
      title: "Handbook of Terrible Plans",
      hook: "He had one job for thirty seconds and still broke the entire kingdom.",
      angle: "Escalating confidence followed by an immediate loop-back punchline.",
      payoutEstimate: "Volume/Loop tier (High share velocity)",
      whyItWins: "Tight loop structure drives repeat views.",
    },
    scenes: [
      { scene: 1, timecode: "00:00:00:00 - 00:00:04:00", visual: "Extreme shock reaction frame, bold framing.", voiceover: "He had one job for thirty seconds and still broke the entire kingdom.", overlay: "30s DISASTER" },
      { scene: 2, timecode: "00:00:04:00 - 00:00:30:00", visual: "Rapid escalation cut snapping back to frame one.", voiceover: "Every warning siren went off, and he doubled down with a smile.", overlay: "LOOP ENDING" },
    ],
  },
};

export async function analyzeChannelAndCompetitors(input: {
  channelHandle?: string;
  topic?: string;
  duration?: string;
}): Promise<ChannelAnalysisResult> {
  const rawHandle = (input.channelHandle || "dastaan-e-fatah").toLowerCase();
  const key = rawHandle.includes("toon") ? "v-toon" : "dastaan-e-fatah";
  const base = structuredClone(DEFAULT_SEED_BY_HANDLE[key]);

  if (input.topic && input.topic.trim().length > 0) {
    const t = input.topic.trim();
    base.winningBook.title = `Book Brief: ${t}`;
    base.winningBook.hook = `Everyone watched the front line for ${t}—until the real trap triggered.`;
    base.scenes[0].voiceover = base.winningBook.hook;
  }

  // Optional live harvest hook if internal brain harvest endpoint is available
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_URL;
  if (siteUrl) {
    try {
      const normalized = siteUrl.startsWith("http") ? siteUrl : `https://${siteUrl}`;
      const res = await fetch(`${normalized}/api/brain/harvest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: `${base.niche} viral shorts competitors`, limit: 3 }),
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.items) && data.items.length > 0) {
          base.dataSource = "live-harvest";
          base.competitors = data.items.slice(0, 3).map((item: any, idx: number) => ({
            title: String(item?.title || `Competitor Trend #${idx + 1}`),
            views: Number(item?.views || 500000 - idx * 90000),
            hookType: String(item?.hookType || "Curiosity gap"),
            durationSec: Number(item?.durationSec || 40),
            retentionScore: Number(item?.retentionScore || 86),
          }));
        }
      }
    } catch {
      // Keep deterministic seed-fallback so pipeline never dies
    }
  }

  return base;
}
