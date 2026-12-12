export interface ToolMatch { name: string; route: string; reason: string; quickFix: string; }
const RULES: { keys: string[]; match: ToolMatch }[] = [
  { keys: ["edit","editing","video","clip","render","ffmpeg","premiere"], match: { name: "Video Studio", route: "/video-studio", reason: "Editing & render workflows.", quickFix: "Use /content-hq preview if worker is offline." } },
  { keys: ["script","hook","book","competitor","channel","content hq","short"], match: { name: "Content HQ", route: "/content-hq", reason: "1-click analysis, book pick & preview.", quickFix: "Click 1-Click Auto Channel Video." } },
  { keys: ["auto","autopilot","schedule","queue","publish"], match: { name: "Autopilot", route: "/autopilot", reason: "Publishing queue & flow.", quickFix: "Keep social tokens optional until ready." } },
  { keys: ["security","sentinel","lock","meta","whatsapp","error","fix"], match: { name: "Security & Sentinel", route: "/security", reason: "Diagnostics & recovery.", quickFix: "Pause Meta retries during cooldown." } }
];
export function findNexoraTool(q: string): ToolMatch {
  const s = q.toLowerCase().trim();
  return RULES.find(r => r.keys.some(k => s.includes(k)))?.match ?? { name: "Content HQ", route: "/content-hq", reason: "Default 1-click studio.", quickFix: "Type goal or error in one line." };
}