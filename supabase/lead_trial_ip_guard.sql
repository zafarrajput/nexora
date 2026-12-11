-- NEXORA Anti-Abuse Free Trial Quota Ledger (1 Free Trial per IP / Device)
create table if not exists public.lead_trial_usage (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  device_hash text not null default '',
  user_email text,
  leads_used integer not null default 0,
  max_free_leads integer not null default 25,
  first_seen_at timestamptz not null default now(),
  last_used_at timestamptz not null default now()
);

create unique index if not exists idx_lead_trial_ip_hash on public.lead_trial_usage (ip_hash);
create index if not exists idx_lead_trial_device_hash on public.lead_trial_usage (device_hash);

alter table public.lead_trial_usage enable row level security;

-- Block direct client tampering; only server routes (service role) or Owner can read/manage
drop policy if exists "Owner manage lead_trial_usage" on public.lead_trial_usage;
create policy "Owner manage lead_trial_usage"
  on public.lead_trial_usage for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'zafarrajput@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'zafarrajput@gmail.com');
