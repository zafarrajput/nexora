import { NextRequest, NextResponse } from "next/server";
import { analyzeChannelAndCompetitors } from "@/lib/channel-intel";

export const runtime = "nodejs";
export const maxDuration = 60;

type SeedAnalysis = Awaited<ReturnType<typeof analyzeChannelAndCompetitors>>;
let liveError: string | null = null;

function isPlaceholderKey(val?: string): boolean {
  if (!val) return true;
  const v = val.trim();
  if (v.length < 20) return true;
  return /^(your_|replace_|changeme|test|demo|todo|xxx)/i.test(v);
}

const GROQ_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "llama-3.3-70b-versatile", "llama-3.1-8b-instant"];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseLooseJson(text: string): any {
  try { return JSON.parse(text); } catch {
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) return null;
    try { return JSON.parse(m[0]); } catch { return null; }
  }
}

function cleanHandle(raw?: string): string {
  const v = String(raw || "").trim();
  if (!v) return "@creator-channel";
  return v.startsWith("@") ? v : `@${v.replace(/\s+/g, "")}`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeLive(raw: any, channelHandle: string, seed: SeedAnalysis): SeedAnalysis | null {
  if (!raw || typeof raw !== "object") return null;
  const wb = raw.winningBook;
  if (!wb || typeof wb.title !== "string" || !wb.title.trim() || typeof wb.hook !== "string" || !wb.hook.trim()) return null;
  const scenesRaw = Array.isArray(raw.scenes) ? raw.scenes : [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scenes = scenesRaw.map((s: any, i: number) => ({
    scene: Number(s?.scene || i + 1),
    timecode: typeof s?.timecode === "string" && s.timecode.trim() ? s.timecode : seed.scenes[i]?.timecode || `00:00:${String(i * 15).padStart(2, "0")}:00`,
    visual: String(s?.visual || ""),
    voiceover: String(s?.voiceover || ""),
    overlay: String(s?.overlay || ""),
  })).filter((s: { visual: string; voiceover: string }) => s.visual || s.voiceover);
  if (scenes.length === 0) return null;
  const competitorsRaw = Array.isArray(raw.competitors) ? raw.competitors : [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const competitors = competitorsRaw.slice(0, 5).map((c: any, i: number) => ({
    title: String(c?.title || `Competitor Idea #${i + 1}`),
    views: Number(c?.views || 250000),
    hookType: String(c?.hookType || "Curiosity gap"),
    durationSec: Number(c?.durationSec || 40),
    retentionScore: Number(c?.retentionScore || 85),
  }));
  const niche = typeof raw.niche === "string" && raw.niche.trim() ? raw.niche.trim() : "Creator Channel Niche";
  return {
    channelHandle,
    niche,
    detectedStyle: typeof raw.detectedStyle === "string" && raw.detectedStyle.trim() ? raw.detectedStyle.trim() : "Native format matching the channel handle and audience",
    competitors: competitors.length ? competitors : seed.competitors,
    winningBook: {
      title: String(wb.title).trim(),
      hook: String(wb.hook).trim(),
      angle: String(wb.angle || `Tailored for ${channelHandle} (${niche})`).trim(),
      payoutEstimate: String(wb.payoutEstimate || `Estimated RPM tier for ${niche}`).trim(),
      whyItWins: String(wb.whyItWins || "Matches audience intent and opening retention.").trim(),
    },
    scenes,
    dataSource: "live-harvest",
  };
}

async function generateLiveAnalysis(input: {
  channelHandle: string;
  topic?: string;
  duration?: string;
  seed: SeedAnalysis;
}): Promise<{ analysis: SeedAnalysis; provider: string; model: string } | null> {
  liveError = null;
  const prompt = [
    "You are NEXORA Auto Channel & Competitor Studio.",
    "Infer the user's channel niche strictly from their channel handle and topic override. Do NOT force historical or desert-fortress themes unless the channel is actually about history/warfare.",
    `Channel Handle: ${input.channelHandle}`,
    `Topic / Niche override: ${input.topic?.trim() || "(infer strictly from channel handle)"}`,
    `Duration: ${input.duration || "45s"}`,
    "Return ONLY a JSON object (no markdown) with shape:",
    '{"niche":string,"detectedStyle":string,"competitors":[{"title":string,"views":number,"hookType":string,"durationSec":number,"retentionScore":number}],"winningBook":{"title":string,"hook":string,"angle":string,"payoutEstimate":string,"whyItWins":string},"scenes":[{"scene":number,"timecode":string,"visual":string,"voiceover":string,"overlay":string}]}',
    "Make hooks, competitor titles, views, retention, and all 3 scenes 100% specific to this user's niche.",
  ].join("\n");
  const errors: string[] = [];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const groqKey = process.env.GROQ_API_KEY?.trim();
    if (!isPlaceholderKey(groqKey)) {
      const models = Array.from(new Set([process.env.GROQ_MODEL?.trim() || "", ...GROQ_MODELS].filter(Boolean)));
      for (const model of models) {
        if (controller.signal.aborted) break;
        try {
          const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            signal: controller.signal,
            headers: { Authorization: `Bearer ${groqKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              model,
              messages: [
                { role: "system", content: "Return ONLY valid JSON, no markdown, no commentary." },
                { role: "user", content: prompt },
              ],
              temperature: 0.7,
            }),
          });
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const data = await res.json().catch(() => ({} as any));
          const text = typeof data?.choices?.[0]?.message?.content === "string" ? data.choices[0].message.content.trim() : "";
          if (res.ok && text) {
            const normalized = normalizeLive(parseLooseJson(text), input.channelHandle, input.seed);
            if (normalized) return { analysis: normalized, provider: "groq", model };
            errors.push(`groq:${model}:bad-json-shape`);
          } else {
            errors.push(`groq:${res.status}:${model}`);
            const msg = String(data?.error?.message || "").toLowerCase();
            const modelOnly = res.status === 404 || /(decommission|deprecat|does not exist|not found|no access|model_permission|permission)/.test(msg) || String(data?.error?.code || "").toLowerCase().includes("model");
            if (!modelOnly) break;
          }
        } catch (err) {
          errors.push(`groq:error:${err instanceof Error ? err.message : "fetch_failed"}`);
          break;
        }
      }
    }

    const gemKey = process.env.GEMINI_API_KEY?.trim();
    if (!isPlaceholderKey(gemKey) && !controller.signal.aborted) {
      try {
        const r = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(gemKey as string)}`,
          {
            method: "POST",
            signal: controller.signal,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: "Return ONLY valid JSON, no markdown." }] },
              contents: [{ role: "user", parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.7, responseMimeType: "application/json" },
            }),
          }
        );
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const d = await r.json().catch(() => ({} as any));
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const text = Array.isArray(d?.candidates?.[0]?.content?.parts) ? d.candidates[0].content.parts.map((p: any) => p?.text || "").join("").trim() : "";
        if (r.ok && text) {
          const normalized = normalizeLive(parseLooseJson(text), input.channelHandle, input.seed);
          if (normalized) return { analysis: normalized, provider: "gemini", model: "gemini-2.5-flash" };
          errors.push("gemini:bad-json-shape");
        } else {
          errors.push(`gemini:${r.status}`);
        }
      } catch (err) {
        errors.push(`gemini:error:${err instanceof Error ? err.message : "fetch_failed"}`);
      }
    }
  } finally {
    clearTimeout(timer);
  }
  if (errors.length) liveError = errors.join("; ");
  return null;
}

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

    const channelHandle = cleanHandle(body?.channelHandle || body?.preset);
    const topic = body?.topic;
    const duration = body?.duration || "45s";

    const seed = await analyzeChannelAndCompetitors({
      channelHandle,
      topic,
      duration,
    });
    let analysis = seed;
    let source: "live" | "seed-fallback" = "seed-fallback";
    let llmProvider: string | null = null;
    let llmDetail = "no live provider key configured (GROQ_API_KEY/GEMINI_API_KEY)";

    const live = await generateLiveAnalysis({ channelHandle, topic, duration, seed });
    if (live) {
      analysis = live.analysis;
      source = "live";
      llmProvider = live.provider;
      llmDetail = `${live.provider}:${live.model}`;
    } else if (liveError) {
      llmDetail = liveError;
    }

    const workerUrl = process.env.RENDER_WORKER_URL;
    const workerSecret = process.env.RENDER_WORKER_SECRET;
    let renderStatus: "preview-ready" | "rendering" | "rendered" = "preview-ready";
    let videoUrl: string | null = null;
    let jobId: string | null = null;
    let workerStatus: string;
    let workerDetail: string;

    if (!workerUrl || !workerSecret) {
      workerStatus = "not-configured";
      workerDetail = "RENDER_WORKER_URL/RENDER_WORKER_SECRET not set — preview only, no render triggered";
    } else {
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
            duration,
          }),
        });
        if (r.ok) {
          const data = await r.json().catch(() => ({}));
          jobId = data?.jobId || "queued";
          videoUrl = data?.videoUrl || null;
          renderStatus = videoUrl ? "rendered" : "rendering";
          workerStatus = videoUrl ? "rendered" : "accepted";
          workerDetail = `worker accepted job (HTTP ${r.status}, jobId=${jobId}${videoUrl ? ", videoUrl present" : ", no videoUrl yet"})`;
        } else {
          workerStatus = "configured-but-rejected";
          workerDetail = `worker responded HTTP ${r.status} — render not started, preview only`;
        }
      } catch (err) {
        workerStatus = "configured-but-unreachable";
        workerDetail = `worker fetch failed (${err instanceof Error ? err.message : "network error"}) — preview only`;
      }
    }

    return NextResponse.json({
      ok: true,
      source,
      analysis,
      llmProvider,
      llmStatus: source,
      llmDetail,
      workerStatus,
      workerDetail,
      renderStatus,
      videoUrl,
      jobId,
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request payload" }, { status: 400 });
  }
}
