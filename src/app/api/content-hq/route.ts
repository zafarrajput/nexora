import { NextRequest, NextResponse } from "next/server";
import { analyzeChannelAndCompetitors } from "@/lib/channel-intel";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body?.action || "auto-channel-video";

    if (action === "solve") {
      const errorText = String(body?.error || "").trim();
      const lower = errorText.toLowerCase();
      if (!errorText) {
        return NextResponse.json({ ok: false, error: "Empty error text" }, { status: 400 });
      }
      if (lower.includes("meta") || lower.includes("whatsapp") || lower.includes("unfamiliar")) {
        return NextResponse.json({
          ok: true,
          cause: "Meta device trust cooldown blocked 2FA/contact change.",
          fixSteps: [
            "Keep WhatsApp & YouTube optional in NEXORA.",
            "Run auto-channel-video to generate analysis, book pick, script, and worker render payload now.",
          ],
        });
      }
      return NextResponse.json({
        ok: true,
        skipped: true,
        status: 503,
        cause: "Render worker or external source not yet attached.",
        fixSteps: [
          "Set RENDER_WORKER_URL and RENDER_WORKER_SECRET in Vercel env vars.",
          "Attach YouTube/harvest items to /api/brain/harvest for live competitor feeds.",
        ],
        command: "curl -I $env:RENDER_WORKER_URL/health",
      });
    }

    const analysis = await analyzeChannelAndCompetitors({
      channelHandle: body?.channelHandle || body?.preset,
      topic: body?.topic,
      duration: body?.duration || "45s",
    });

    const workerUrl = process.env.RENDER_WORKER_URL;
    const workerSecret = process.env.RENDER_WORKER_SECRET;
    let renderStatus: "preview-ready" | "rendering" | "rendered" = "preview-ready";
    let videoUrl: string | null = null;
    let jobId: string | null = null;

    if (workerUrl && workerSecret) {
      try {
        const r = await fetch(`${workerUrl.replace(/\/$/, "")}/render`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${workerSecret}`,
          },
          body: JSON.stringify({
            channelHandle: analysis.channelHandle,
            winningBook: analysis.winningBook,
            scenes: analysis.scenes,
            duration: body?.duration || "45s",
          }),
        });
        if (r.ok) {
          const data = await r.json();
          jobId = data?.jobId || "queued";
          videoUrl = data?.videoUrl || null;
          renderStatus = videoUrl ? "rendered" : "rendering";
        }
      } catch {
        renderStatus = "preview-ready";
      }
    }

    return NextResponse.json({
      ok: true,
      analysis,
      renderStatus,
      videoUrl,
      jobId,
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request payload" }, { status: 400 });
  }
}

