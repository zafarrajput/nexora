export interface ToolMatch {
  name: string;
  route: string;
  reason: string;
  quickFix: string;
}

const RULES: { keys: string[]; match: ToolMatch }[] = [
  {
    keys: ["edit", "editing", "video", "clip", "render", "ffmpeg", "premiere"],
    match: {
      name: "Video Studio",
      route: "/video-studio",
      reason: "Editing & render workflows.",
      quickFix: "Use /content-hq preview if worker is offline.",
    },
  },
  {
    keys: ["script", "hook", "book", "competitor", "channel", "content hq", "short"],
    match: {
      name: "Content HQ",
      route: "/content-hq",
      reason: "1-click analysis, book pick & preview.",
      quickFix: "Click 1-Click Auto Channel Video.",
    },
  },
  {
    keys: ["auto", "autopilot", "schedule", "queue", "publish", "upload"],
    match: {
      name: "Autopilot",
      route: "/autopilot",
      reason: "Publishing queue & flow.",
      quickFix: "Keep social tokens optional until ready.",
    },
  },
  {
    keys: ["security", "sentinel", "lock", "meta", "whatsapp", "error", "fix"],
    match: {
      name: "Security & Sentinel",
      route: "/security",
      reason: "Diagnostics & recovery.",
      quickFix: "Pause Meta retries during cooldown.",
    },
  },
  {
    keys: ["mcn", "creator network", "channels", "roster"],
    match: {
      name: "MCN Hub",
      route: "/mcn",
      reason: "Multi-channel management.",
      quickFix: "Filter creators by status.",
    },
  },
  {
    keys: ["agency", "client", "clients", "campaign", "brief"],
    match: {
      name: "Agency Studio",
      route: "/agency-studio",
      reason: "Client campaigns & deliverables.",
      quickFix: "Open active brief first.",
    },
  },
  {
    keys: ["growth", "analytics", "seo", "trend", "reach"],
    match: {
      name: "Growth Intelligence",
      route: "/growth-intelligence",
      reason: "Audience & growth insights.",
      quickFix: "Check latest harvested topics.",
    },
  },
  {
    keys: ["ai team", "agents", "team", "roles"],
    match: {
      name: "AI Team",
      route: "/ai-team",
      reason: "Specialized AI agent workflows.",
      quickFix: "Pick one agent per task.",
    },
  },
];

const NAV_INTENT_RE =
  /\b(le jao|lejao|open|go to|take me|redirect|khul|kholo|bhejo|chalo|start|karna hai|karwani hai|chahiye)\b|لے جا|کھولو|بھیجو|چلو/i;

export function shouldAutoRedirect(q: string): boolean {
  const s = q.toLowerCase().trim();
  if (!s) return false;
  const hasToolKey = RULES.some((r) => r.keys.some((k) => s.includes(k)));
  return hasToolKey && NAV_INTENT_RE.test(q);
}

export function findNexoraTool(q: string): ToolMatch {
  const s = q.toLowerCase().trim();
  return (
    RULES.find((r) => r.keys.some((k) => s.includes(k)))?.match ?? {
      name: "Content HQ",
      route: "/content-hq",
      reason: "Default 1-click studio.",
      quickFix: "Type goal or error in one line.",
    }
  );
}
