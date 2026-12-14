import type { Lead } from "./sellbirdEngine";
import { sbSelect, sbUpsert } from "./supabaseStore";

const TABLE = "sellbird_leads";

/**
 * Load all leads from Supabase. Returns null if Supabase is not configured.
 */
export async function loadLeadsFromSupabase(): Promise<Lead[] | null> {
  return sbSelect<Lead>(TABLE).catch(() => null);
}

/**
 * Upsert a single lead into Supabase. Returns false if Supabase is not configured.
 */
export async function upsertLeadToSupabase(lead: Lead): Promise<boolean> {
  return sbUpsert(TABLE, [lead as unknown as Record<string, unknown>], "id").catch(() => false);
}

/**
 * Delete a lead from Supabase by ID. Returns false if Supabase is not configured.
 */
export async function deleteLeadFromSupabase(leadId: string): Promise<boolean> {
  const cfg = (() => {
  const url =
  process.env.SUPABASE_URL?.trim() ||
  process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
  process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return null;
  return { url: url.replace(/\/+$/, ""), key };
  })();
  if (!cfg) return false;
  const res = await fetch(
  `${cfg.url}/rest/v1/${TABLE}?id=eq.${encodeURIComponent(leadId)}`,
  {
  method: "DELETE",
  headers: {
  apikey: cfg.key,
  Authorization: `Bearer ${cfg.key}`,
  Prefer: "return=minimal",
  },
  }
  ).catch(() => null);
  return Boolean(res && res.ok);
}

/**
 * Upsert multiple leads into Supabase. Returns false if Supabase is not configured.
 */
export async function upsertLeadsToSupabase(leads: Lead[]): Promise<boolean> {
  return sbUpsert(TABLE, leads as unknown as Record<string, unknown>[], "id").catch(() => false);
}


