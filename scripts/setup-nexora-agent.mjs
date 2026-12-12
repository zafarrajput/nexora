import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import readline from "node:readline/promises";
import { exec } from "node:child_process";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const openUrl = (u) => exec(`start "" "${u}"`);

console.log("\n=== NEXORA Setup Agent ===\n");

// 1. Auto-generate internal secrets
const workerSecret = crypto.randomBytes(32).toString("hex");
const cronSecret = crypto.randomBytes(24).toString("hex");
console.log("[1/4] Generated RENDER_WORKER_SECRET & CRON_SECRET automatically.\n");

// 2. WhatsApp Cloud API
console.log("[2/4] Opening Meta Developers for WhatsApp keys...");
openUrl("https://developers.facebook.com/apps/");
const waPhoneId = (await rl.question("Paste WHATSAPP_PHONE_NUMBER_ID: ")).trim();
const waToken = (await rl.question("Paste WHATSAPP_TOKEN: ")).trim();
const waApprover = (await rl.question("Enter WHATSAPP_APPROVER_PHONE (e.g. 923001234567): ")).trim();

// 3. YouTube OAuth + automatic Refresh Token capture
console.log("\n[3/4] Opening Google Cloud Console (enable YouTube Data API v3 & create Web OAuth Client with redirect URI http://localhost:4321/callback)...");
openUrl("https://console.cloud.google.com/apis/credentials");
const ytClientId = (await rl.question("Paste YOUTUBE_CLIENT_ID: ")).trim();
const ytClientSecret = (await rl.question("Paste YOUTUBE_CLIENT_SECRET: ")).trim();

const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
authUrl.searchParams.set("client_id", ytClientId);
authUrl.searchParams.set("redirect_uri", "http://localhost:4321/callback");
authUrl.searchParams.set("response_type", "code");
authUrl.searchParams.set("scope", "https://www.googleapis.com/auth/youtube.upload");
authUrl.searchParams.set("access_type", "offline");
authUrl.searchParams.set("prompt", "consent");

console.log("\nOpening Google login to capture YOUTUBE_REFRESH_TOKEN automatically...");
openUrl(authUrl.toString());

const refreshToken = await new Promise((resolve, reject) => {
  const srv = http.createServer(async (req, res) => {
    const u = new URL(req.url, "http://localhost:4321");
    if (u.pathname !== "/callback") return;
    const code = u.searchParams.get("code");
    if (!code) {
      res.end("Missing code");
      return reject(new Error("No auth code received"));
    }
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: ytClientId,
        client_secret: ytClientSecret,
        redirect_uri: "http://localhost:4321/callback",
        grant_type: "authorization_code",
      }),
    });
    const data = await tokenRes.json();
    res.end("NEXORA YouTube token captured! Close this tab and return to PowerShell.");
    srv.close();
    if (!data.refresh_token) return reject(new Error(JSON.stringify(data)));
    resolve(data.refresh_token);
  });
  srv.listen(4321);
});

console.log("Captured YOUTUBE_REFRESH_TOKEN automatically!\n");

// 4. Write local .env files
const workerEnv = [
  `RENDER_WORKER_SECRET=${workerSecret}`,
  `WHATSAPP_TOKEN=${waToken}`,
  `WHATSAPP_PHONE_NUMBER_ID=${waPhoneId}`,
  `WHATSAPP_APPROVER_PHONE=${waApprover}`,
  `YOUTUBE_CLIENT_ID=${ytClientId}`,
  `YOUTUBE_CLIENT_SECRET=${ytClientSecret}`,
  `YOUTUBE_REFRESH_TOKEN=${refreshToken}`,
].join("\n") + "\n";

fs.writeFileSync("render-worker/.env", workerEnv, "utf8");
fs.appendFileSync(".env.local", `\nRENDER_WORKER_SECRET=${workerSecret}\nCRON_SECRET=${cronSecret}\n`, "utf8");

console.log("[4/4] Saved render-worker/.env and updated .env.local!");
console.log("\nCopy these into Render/Railway Worker & Vercel:");
console.log(workerEnv);
console.log(`CRON_SECRET=${cronSecret}`);
rl.close();