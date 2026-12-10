-- NEXORA Production Schema (Supabase Postgres)
create table if not exists public.brain_state (
  id text primary key default 'default',
  score integer not null default 45,
  version text not null default 'v1',
  signals_count integer not null default 0,
  avg_ctr numeric(6,2) not null default 7.2,
  avg_retention numeric(6,2) not null default 60.0,
  insights jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.shield_state (
  id text primary key default 'default',
  mode text not null default 'NORMAL_ACTIVE',
  threat_level integer not null default 8,
  blocked_attacks integer not null default 0,
  protected_users_count integer not null default 1,
  safe_zone_reason text not null default '',
  events jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.mcn_channels (
  id text primary key,
  name text not null,
  platform text not null default 'YouTube',
  subscribers integer not null default 0,
  ctr numeric(6,2) not null default 0,
  retention numeric(6,2) not null default 0,
  status text not null default 'ACTIVE',
  partner_manager text not null default 'Assigned PM',
  last_escalation text,
  updated_at timestamptz not null default now()
);

insert into public.brain_state (id) values ('default') on conflict (id) do nothing;
insert into public.shield_state (id) values ('default') on conflict (id) do nothing;
