import { NextRequest, NextResponse } from "next/server";

export interface GrowthOpportunity {
  id: string;
  title: string;
  platform: "YouTube" | "Shorts" | "Facebook";
  hookScore: number;
  retentionLift: string;
  status: "Ready" | "Testing" | "Queued";
  action: string;
}

export interface GrowthSnapshot {
  channelHandle: string;
  niche: string;
  avgCtr: string;
  avgRetention: string;
  thirtyDayViews: string;
  viralVelocity: number;
  opportunities: GrowthOpportunity[];
  updatedAt: string;
}

function buildFallbackSnapshot(channel = "@dastaan-e-fatah", niche = "Historical Storytelling & Shorts"): GrowthSnapshot {
  return {
    channelHandle: channel.trim() || "@dastaan-e-fatah",
    niche: niche.trim() || "Historical Storytelling & Shorts",
    avgCtr: "8.4%",
    avgRetention: "61.2%",
    thirtyDayViews: "148,500",
    viralVelocity: 84,
    updatedAt: new Date().toISOString(),
    opportunities: [
      {
        id: "gi-1",
        title: "3-Second Pattern-Interrupt Cold Open",
        platform: "Shorts",
        hookScore: 93,
        retentionLift: "+14.5%",
        status: "Ready",
        action: "Lead with the climax frame before the narration starts."
      },
      {
        id: "gi-2",
        title: "High-Contrast 9:16 Split-Face Thumbnail Test",
        platform: "YouTube",
        hookScore: 89,
        retentionLift: "+2.1% CTR",
        status: "Testing",
        action: "Pair dramatic rim lighting with 3-word Urdu/English hook text."
      },
      {
        id: "gi-3",
        title: "Cross-Post Episode Cutdowns to Facebook Reels",
        platform: "Facebook",
        hookScore: 86,
        retentionLift: "+42K Reach",
        status: "Queued",
        action: "Publish 45s cliffhanger cut 2 hours after YouTube upload."
      }
    ]
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const channel = searchParams.get("channel") ?? "@dastaan-e-fatah";
  const niche = searchParams.get("niche") ?? "Historical Storytelling & Shorts";
  return NextResponse.json({ ok: true, data: buildFallbackSnapshot(channel, niche) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const channel = typeof body.channel === "string" ? body.channel : "@dastaan-e-fatah";
    const niche = typeof body.niche === "string" ? body.niche : "Historical Storytelling & Shorts";
    const data = buildFallbackSnapshot(channel, niche);
    return NextResponse.json({ ok: true, data });
  } catch {
    return NextResponse.json({ ok: true, data: buildFallbackSnapshot() });
  }
}
