import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get("hub.mode");
  const token = req.nextUrl.searchParams.get("hub.verify_token");
  const challenge = req.nextUrl.searchParams.get("hub.challenge");
  if (mode === "subscribe" && token === process.env.CRON_SECRET) {
    return new NextResponse(challenge, { status: 200 });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

export async function POST(req: NextRequest) {
  const payload = await req.json();
  const btnId =
    payload?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.interactive?.button_reply?.id || "";

  const match = btnId.match(/^(approve|reject)_(.+)$/);
  if (match) {
    const [, action, jobId] = match;
    const workerUrl = process.env.RENDER_WORKER_URL;
    if (!workerUrl) {
      return NextResponse.json(
        { ok: true, skipped: true, reason: "RENDER_WORKER_URL not configured" },
        { status: 503 }
      );
    }
    await fetch(`${workerUrl}/jobs/${jobId}/decision`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-worker-secret": process.env.RENDER_WORKER_SECRET || "",
      },
      body: JSON.stringify({ decision: action }),
    });
  }
  return NextResponse.json({ ok: true });
}
