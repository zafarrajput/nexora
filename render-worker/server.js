import express from "express";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { google } from "googleapis";

const app = express();
app.use(express.json({ limit: "25mb" }));

const jobs = new Map();

function auth(req, res, next) {
  if (req.headers["x-worker-secret"] !== process.env.RENDER_WORKER_SECRET) {
    return res.status(401).json({ error: "unauthorized" });
  }
  next();
}

async function sendWhatsAppApproval(job) {
  const url = `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
  const body = {
    messaging_product: "whatsapp",
    to: process.env.WHATSAPP_APPROVER_PHONE,
    type: "interactive",
    interactive: {
      type: "button",
      body: { text: `NEXORA Job ${job.id}\nTitle: ${job.title}\nHook: ${job.hook}\nApprove to upload to YouTube?` },
      action: {
        buttons: [
          { type: "reply", reply: { id: `approve_${job.id}`, title: "Approve Upload" } },
          { type: "reply", reply: { id: `reject_${job.id}`, title: "Reject" } },
        ],
      },
    },
  };
  await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function uploadToYouTube(job) {
  const oauth2 = new google.auth.OAuth2(
    process.env.YOUTUBE_CLIENT_ID,
    process.env.YOUTUBE_CLIENT_SECRET
  );
  oauth2.setCredentials({ refresh_token: process.env.YOUTUBE_REFRESH_TOKEN });
  const youtube = google.youtube({ version: "v3", auth: oauth2 });
  const res = await youtube.videos.insert({
    part: ["snippet", "status"],
    requestBody: {
      snippet: { title: job.title, description: `${job.hook}\n\n${job.storyline}` },
      status: { privacyStatus: "private" },
    },
    media: { body: fs.createReadStream(job.outputPath) },
  });
  return res.data.id;
}

app.post("/jobs", auth, async (req, res) => {
  const id = `job_${Date.now()}`;
  const outDir = `/tmp/${id}`;
  fs.mkdirSync(outDir, { recursive: true });
  const outputPath = path.join(outDir, "final.mp4");

  const job = {
    id,
    title: req.body.title || "NEXORA Episode",
    hook: req.body.hook || "",
    storyline: req.body.storyline || "",
    status: "rendering",
    outputPath,
  };
  jobs.set(id, job);

  const ff = spawn("ffmpeg", [
    "-y", "-f", "lavfi", "-i", "color=c=black:s=1080x1920:d=8",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", outputPath,
  ]);

  ff.on("exit", async (code) => {
    if (code !== 0) {
      job.status = "render_failed";
      return;
    }
    job.status = "awaiting_whatsapp_approval";
    await sendWhatsAppApproval(job);
  });

  res.json({ ok: true, jobId: id });
});

app.post("/jobs/:id/decision", auth, async (req, res) => {
  const job = jobs.get(req.params.id);
  if (!job) return res.status(404).json({ error: "not_found" });
  if (req.body.decision !== "approve") {
    job.status = "rejected";
    return res.json({ ok: true, status: job.status });
  }
  job.status = "uploading";
  const youtubeId = await uploadToYouTube(job);
  job.status = "uploaded";
  job.youtubeId = youtubeId;
  res.json({ ok: true, status: job.status, youtubeId });
});

app.get("/health", (_req, res) => {
  res.status(200).json({
    ok: true,
    service: "nexora-render-worker",
    workerStarted: Boolean(globalThis.__nexoraQueueStarted),
  });
});

// Start the Supabase pending-render queue worker once when enabled
if (process.env.ENABLE_QUEUE_WORKER === "true") {
  const supaUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const srvKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (supaUrl && srvKey) {
    if (!globalThis.__nexoraQueueStarted) {
      globalThis.__nexoraQueueStarted = true;
      import("./worker.mjs")
        .then((mod) => {
          if (typeof mod.startQueueWorker === "function") {
            return mod.startQueueWorker();
          }
          globalThis.__nexoraQueueStarted = false;
          console.warn("worker.mjs does not export startQueueWorker(); skipping queue worker.");
        })
        .catch((err) => {
          globalThis.__nexoraQueueStarted = false;
          console.error("Failed to load/start worker.mjs queue worker:", err.message);
        });
    }
  } else {
    console.warn("ENABLE_QUEUE_WORKER=true but SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY are not set; skipping queue worker.");
  }
}

const port = Number(process.env.PORT || 8080);
app.listen(port, () => {
  console.log(`[render-worker] listening on port ${port}`);
});
