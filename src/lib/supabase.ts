import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const OWNER_EMAIL = (process.env.NEXT_PUBLIC_OWNER_EMAIL || 'zafarrajput989870@gmail.com').toLowerCase();

export const isSupabaseConfigured: boolean = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

let client: SupabaseClient | null = null;
export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (client) return client;
  client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  return client;
}

export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  return { url, anonKey, configured: isSupabaseConfigured };
}

export async function supabaseRest(table: string, query = '') {
  const cfg = getSupabaseConfig();
  if (!cfg.configured) return null;
  const endpoint = cfg.url.replace(/\/$/, '') + '/rest/v1/' + table + query;
  const res = await fetch(endpoint, {
    headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + cfg.anonKey, 'Content-Type': 'application/json' },
    cache: 'no-store',
  });
  if (!res.ok) return null;
  return res.json();
}
