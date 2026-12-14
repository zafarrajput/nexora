import { NextResponse } from "next/server";
import type { Lead, Niche, EmailStatus, Priority } from "@/lib/sellbirdEngine";
import {
  processLead,
  sortPipeline,
  filterByNiche,
  filterByEmailStatus,
  filterByPriority,
  getPendingApproval,
  approveLead,
  rejectLead,
  flagLead,
  advanceOutreach,
  getPipelineStats,
} from "@/lib/sellbirdEngine";
import { loadLeadsFromSupabase, upsertLeadToSupabase, upsertLeadsToSupabase } from "@/lib/sellbirdSupabase";

// ─── Hybrid store: Supabase first, in-memory fallback ────────────────────────

let leadsStore: Lead[] = [];
let supabaseAvailable = false;

async function initStore() {
  if (leadsStore.length > 0) return;

  // Try Supabase first
  const fromDb = await loadLeadsFromSupabase();
  if (fromDb && fromDb.length > 0) {
  leadsStore = fromDb;
  supabaseAvailable = true;
  return;
  }

  // Fallback: seed demo data in-memory
  supabaseAvailable = false;
  const demoLeads: Partial<Lead>[] = [
  {
  name: "Ali Khan",
  email: "ali@podcastpro.pk",
  niche: "podcast_editor" as Niche,
  emailStatus: "verified" as EmailStatus,
  createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
  name: "Sara Ahmed",
  email: "sara@ytgrowth.com",
  niche: "youtube_retention" as Niche,
  emailStatus: "verified" as EmailStatus,
  createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
  name: "Bilal Tariq",
  email: "bilal@shortsking.pk",
  niche: "shorts_reels" as Niche,
  emailStatus: "risky" as EmailStatus,
  createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
  name: "Fatima Noor",
  email: "fatima@events.pk",
  niche: "event_sizzle" as Niche,
  emailStatus: "pending" as EmailStatus,
  createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
  {
  name: "Hassan Raza",
  email: "hassan@weddings.pk",
  niche: "wedding_retouch" as Niche,
  emailStatus: "invalid" as EmailStatus,
  createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
  ];
  leadsStore = demoLeads.map((l) => processLead(l));
}

async function persistLead(lead: Lead) {
  if (!supabaseAvailable) return;
  await upsertLeadToSupabase(lead);
}

async function persistAllLeads() {
  if (!supabaseAvailable) return;
  await upsertLeadsToSupabase(leadsStore);
}

// ─── GET handler ─────────────────────────────────────────────────────────────

export async function GET(request: Request) {
  await initStore();
  const { searchParams } = new URL(request.url);
  const niche = searchParams.get("niche") as Niche | null;
  const emailStatus = searchParams.get("emailStatus") as EmailStatus | null;
  const priority = searchParams.get("priority") as Priority | null;
  const pending = searchParams.get("pending");

  let result = leadsStore;

  if (niche) result = filterByNiche(result, niche);
  if (emailStatus) result = filterByEmailStatus(result, emailStatus);
  if (priority) result = filterByPriority(result, priority);
  if (pending === "true") result = getPendingApproval(result);

  result = sortPipeline(result);

  const stats = getPipelineStats(leadsStore);

  return NextResponse.json({
  leads: result,
  stats,
  });
}

// ─── POST handler ────────────────────────────────────────────────────────────

export async function POST(request: Request) {
  await initStore();
  const body = await request.json();
  const action = body.action;

  switch (action) {
  // ── Add a new lead ──
  case "add": {
  const newLead = processLead({
  name: body.name,
  email: body.email,
  niche: body.niche,
  emailStatus: body.emailStatus,
  });
  leadsStore.push(newLead);
  await persistLead(newLead);
  return NextResponse.json({ lead: newLead, total: leadsStore.length });
  }

  // ── Approve a lead ──
  case "approve": {
  const lead = leadsStore.find((l) => l.id === body.leadId);
  if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  const result = approveLead(lead, body.reviewer ?? "system", body.notes ?? "");
  leadsStore = leadsStore.map((l) => (l.id === lead.id ? result.lead : l));
  await upsertLeadToSupabase(result.lead);
  return NextResponse.json(result);
  }

  // ── Reject a lead ──
  case "reject": {
  const lead = leadsStore.find((l) => l.id === body.leadId);
  if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  const result = rejectLead(lead, body.reviewer ?? "system", body.notes ?? "");
  leadsStore = leadsStore.map((l) => (l.id === lead.id ? result.lead : l));
  await upsertLeadToSupabase(result.lead);
  return NextResponse.json(result);
  }

  // ── Flag a lead ──
  case "flag": {
  const lead = leadsStore.find((l) => l.id === body.leadId);
  if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  const result = flagLead(lead, body.reviewer ?? "system", body.notes ?? "");
  leadsStore = leadsStore.map((l) => (l.id === lead.id ? result.lead : l));
  await upsertLeadToSupabase(result.lead);
  return NextResponse.json(result);
  }

  // ── Advance outreach step ──
  case "advanceOutreach": {
  const lead = leadsStore.find((l) => l.id === body.leadId);
  if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  const updated = advanceOutreach(lead);
  leadsStore = leadsStore.map((l) => (l.id === lead.id ? updated : l));
  await upsertLeadToSupabase(updated);
  return NextResponse.json({ lead: updated });
  }

  // ── Get stats ──
  case "stats": {
  const stats = getPipelineStats(leadsStore);
  return NextResponse.json({ stats });
  }

  default:
  return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
  }
}

