/**
 * SellBird Lead Pipeline Engine
 *
 * Niches: podcast_editor, youtube_retention, shorts_reels, event_sizzle, wedding_retouch
 * Lead Score: 0-100
 * Priority: hot / warm / cold
 * Email Verification: verified / risky / invalid / pending
 * 3-Step Outreach Draft
 * Approval Queue
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export type Niche =
  | "podcast_editor"
  | "youtube_retention"
  | "shorts_reels"
  | "event_sizzle"
  | "wedding_retouch";

export type LeadScore = number; // 0-100

export type Priority = "hot" | "warm" | "cold";

export type EmailStatus = "verified" | "risky" | "invalid" | "pending";

export interface Lead {
  id: string;
  name: string;
  email: string;
  niche: Niche;
  score: LeadScore;
  priority: Priority;
  emailStatus: EmailStatus;
  outreachStep: number; // 0 = not started, 1-3 = steps completed
  outreachDrafts: OutreachDraft[];
  approved: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OutreachDraft {
  step: number; // 1, 2, or 3
  subject: string;
  body: string;
  status: "draft" | "sent" | "replied";
  sentAt?: string;
  repliedAt?: string;
}

export interface ApprovalQueueItem {
  leadId: string;
  action: "approve" | "reject" | "flag";
  reviewer: string;
  notes: string;
  timestamp: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

export const NICHES: Niche[] = [
  "podcast_editor",
  "youtube_retention",
  "shorts_reels",
  "event_sizzle",
  "wedding_retouch",
];

export const EMAIL_STATUSES: EmailStatus[] = [
  "verified",
  "risky",
  "invalid",
  "pending",
];

export const PRIORITY_ORDER: Priority[] = ["hot", "warm", "cold"];

// ─── Lead Scoring Engine ─────────────────────────────────────────────────────

export function calculateLeadScore(lead: Partial<Lead>): LeadScore {
  let score = 0;
  switch (lead.emailStatus) {
  case "verified": score += 30; break;
  case "risky": score += 15; break;
  case "pending": score += 10; break;
  case "invalid": default: score += 0; break;
  }
  const nicheDemand: Record<Niche, number> = {
  podcast_editor: 25, youtube_retention: 22, shorts_reels: 20,
  event_sizzle: 18, wedding_retouch: 15,
  };
  score += nicheDemand[lead.niche as Niche] ?? 10;
  if (lead.createdAt) {
  const daysSince = Math.floor((Date.now() - new Date(lead.createdAt).getTime()) / 86400000);
  if (daysSince <= 7) score += 15;
  else if (daysSince <= 30) score += 10;
  else if (daysSince <= 90) score += 5;
  }
  if (lead.outreachStep === 3) score += 15;
  else if (lead.outreachStep === 2) score += 10;
  else if (lead.outreachStep === 1) score += 5;
  if (lead.approved) score += 15;
  return Math.min(100, Math.max(0, Math.round(score)));
}

export function assignPriority(score: LeadScore): Priority {
  if (score >= 70) return "hot";
  if (score >= 40) return "warm";
  return "cold";
}

// ─── Outreach Draft Generator ────────────────────────────────────────────────

export function generateOutreachDrafts(lead: Lead): OutreachDraft[] {
  const nicheLabel: Record<Niche, string> = {
  podcast_editor: "Podcast Editing",
  youtube_retention: "YouTube Retention",
  shorts_reels: "Shorts & Reels",
  event_sizzle: "Event Sizzle Reels",
  wedding_retouch: "Wedding Retouching",
  };
  const nicheService = nicheLabel[lead.niche] ?? "Video Services";
  const firstName = lead.name.split(" ")[0];
  return [
  {
  step: 1,
  subject: `Quick question about ${nicheService} — ${lead.name}`,
  body: `Hi ${firstName},\n\nI noticed you're working in ${nicheService}. We help creators and agencies in this space save 10+ hours per week with automated editing workflows.\n\nWould you be open to a quick 10-minute call this week?\n\nBest,\n[Your Name]`,
  status: "draft",
  },
  {
  step: 2,
  subject: `Following up: ${nicheService} workflow`,
  body: `Hi ${firstName},\n\nJust following up on my previous email. I know you're busy, but I wanted to share a quick case study:\n\nA ${nicheService} creator we worked with saved 15 hours/week and increased output by 40%.\n\nStill interested in a quick chat?\n\nBest,\n[Your Name]`,
  status: "draft",
  },
  {
  step: 3,
  subject: `Last try: ${nicheService} offer`,
  body: `Hi ${firstName},\n\nI don't want to be a bother, so this will be my last email.\n\nIf you're ever interested in ${nicheService} support, here's a special offer: 20% off your first month.\n\nNo pressure at all — just wanted to leave the door open.\n\nBest,\n[Your Name]`,
  status: "draft",
  },
  ];
}

// ─── Pipeline Operations ─────────────────────────────────────────────────────

export function processLead(rawLead: Partial<Lead>): Lead {
  const now = new Date().toISOString();
  const score = calculateLeadScore(rawLead);
  const priority = assignPriority(score);
  const baseLead = {
  ...rawLead,
  score,
  priority,
  emailStatus: rawLead.emailStatus ?? "pending",
  outreachStep: rawLead.outreachStep ?? 0,
  outreachDrafts: [],
  approved: rawLead.approved ?? false,
  createdAt: rawLead.createdAt ?? now,
  updatedAt: rawLead.updatedAt ?? now,
  } as Lead;
  const outreachDrafts = generateOutreachDrafts(baseLead);
  return {
  id: rawLead.id ?? `lead_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
  name: rawLead.name ?? "Unknown",
  email: rawLead.email ?? "",
  niche: rawLead.niche ?? "podcast_editor",
  score,
  priority,
  emailStatus: rawLead.emailStatus ?? "pending",
  outreachStep: rawLead.outreachStep ?? 0,
  outreachDrafts,
  approved: rawLead.approved ?? false,
  createdAt: rawLead.createdAt ?? now,
  updatedAt: now,
  };
}

export function sortPipeline(leads: Lead[]): Lead[] {
  const priorityRank: Record<Priority, number> = { hot: 0, warm: 1, cold: 2 };
  return [...leads].sort((a, b) => {
  const pDiff = priorityRank[a.priority] - priorityRank[b.priority];
  if (pDiff !== 0) return pDiff;
  return b.score - a.score;
  });
}

export function filterByNiche(leads: Lead[], niche: Niche): Lead[] {
  return leads.filter((l) => l.niche === niche);
}

export function filterByEmailStatus(leads: Lead[], status: EmailStatus): Lead[] {
  return leads.filter((l) => l.emailStatus === status);
}

export function filterByPriority(leads: Lead[], priority: Priority): Lead[] {
  return leads.filter((l) => l.priority === priority);
}

export function getPendingApproval(leads: Lead[]): Lead[] {
  return leads.filter((l) => !l.approved);
}

export function approveLead(lead: Lead, reviewer: string, notes: string): { lead: Lead; queueItem: ApprovalQueueItem } {
  const now = new Date().toISOString();
  return {
  lead: { ...lead, approved: true, updatedAt: now },
  queueItem: { leadId: lead.id, action: "approve" as const, reviewer, notes, timestamp: now },
  };
}

export function rejectLead(lead: Lead, reviewer: string, notes: string): { lead: Lead; queueItem: ApprovalQueueItem } {
  const now = new Date().toISOString();
  return {
  lead: { ...lead, approved: false, updatedAt: now },
  queueItem: { leadId: lead.id, action: "reject" as const, reviewer, notes, timestamp: now },
  };
}

export function flagLead(lead: Lead, reviewer: string, notes: string): { lead: Lead; queueItem: ApprovalQueueItem } {
  const now = new Date().toISOString();
  return {
  lead: { ...lead, updatedAt: now },
  queueItem: { leadId: lead.id, action: "flag" as const, reviewer, notes, timestamp: now },
  };
}

export function advanceOutreach(lead: Lead): Lead {
  const newStep = Math.min(3, lead.outreachStep + 1);
  const now = new Date().toISOString();
  const updatedDrafts = lead.outreachDrafts.map((d) =>
  d.step === newStep ? { ...d, status: "sent" as const, sentAt: now } : d
  );
  return { ...lead, outreachStep: newStep, outreachDrafts: updatedDrafts, updatedAt: now };
}

export function getPipelineStats(leads: Lead[]): {
  total: number;
  byPriority: Record<Priority, number>;
  byNiche: Record<Niche, number>;
  byEmailStatus: Record<EmailStatus, number>;
  avgScore: number;
  pendingApproval: number;
  approved: number;
} {
  const byPriority: Record<Priority, number> = { hot: 0, warm: 0, cold: 0 };
  const byNiche: Record<Niche, number> = {
  podcast_editor: 0, youtube_retention: 0, shorts_reels: 0,
  event_sizzle: 0, wedding_retouch: 0,
  };
  const byEmailStatus: Record<EmailStatus, number> = {
  verified: 0, risky: 0, invalid: 0, pending: 0,
  };
  let totalScore = 0;
  for (const lead of leads) {
  byPriority[lead.priority]++;
  byNiche[lead.niche] = (byNiche[lead.niche] ?? 0) + 1;
  byEmailStatus[lead.emailStatus] = (byEmailStatus[lead.emailStatus] ?? 0) + 1;
  totalScore += lead.score;
  }
  return {
  total: leads.length,
  byPriority,
  byNiche,
  byEmailStatus,
  avgScore: leads.length > 0 ? Math.round(totalScore / leads.length) : 0,
  pendingApproval: leads.filter((l) => !l.approved).length,
  approved: leads.filter((l) => l.approved).length,
  };
}

