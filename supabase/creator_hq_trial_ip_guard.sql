create table if not exists public.creator_hq_trial_usage (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  device_hash text not null default '',
  user_email text,
  runs_used integer not null default 0,
  max_free_runs integer not null default 5,
  first_seen_at timestamptz not null default now(),
  last_used_at timestamptz not null default now()
);

create unique index if not exists idx_creator_hq_trial_ip_hash on public.creator_hq_trial_usage (ip_hash);
create index if not exists idx_creator_hq_trial_device_hash on public.creator_hq_trial_usage (device_hash);

alter table public.creator_hq_trial_usage enable row level security;

drop policy if exists "Owner manage creator_hq_trial_usage" on public.creator_hq_trial_usage;
create policy "Owner manage creator_hq_trial_usage"
  on public.creator_hq_trial_usage for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'zafarrajput@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'zafarrajput@gmail.com');
