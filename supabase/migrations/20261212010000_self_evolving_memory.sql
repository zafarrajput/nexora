-- NEXORA Autonomous Self-Evolving Memory & Pattern Ledger
create table if not exists public.nexora_self_memory (
  id uuid primary key default gen_random_uuid(),
  service_key text not null,
  topic_key text not null,
  learned_summary text not null,
  best_output jsonb not null default '{}'::jsonb,
  hit_count integer not null default 1,
  quality_score numeric(5,2) not null default 75.00,
  last_evolved_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (service_key, topic_key)
);

create index if not exists idx_nexora_self_memory_rank
  on public.nexora_self_memory (service_key, quality_score desc, hit_count desc);

alter table public.nexora_self_memory enable row level security;

drop policy if exists "Service role full access on nexora_self_memory" on public.nexora_self_memory;
create policy "Service role full access on nexora_self_memory"
  on public.nexora_self_memory
  for all
  using (true)
  with check (true);
