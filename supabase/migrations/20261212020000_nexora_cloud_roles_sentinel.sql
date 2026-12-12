create table if not exists public.nexora_profiles (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  full_name text,
  role text not null default 'team' check (role in ('admin', 'team')),
  workspace_scope text default 'events',
  created_at timestamptz not null default now()
);

insert into public.nexora_profiles (email, full_name, role, workspace_scope)
values ('usamaali567654567@gmail.com', 'Usman', 'admin', 'all')
on conflict (email) do update set role = 'admin', workspace_scope = 'all';

create table if not exists public.nexora_publish_jobs (
  id text primary key,
  platform text not null check (platform in ('youtube', 'instagram', 'facebook', 'tiktok')),
  title text not null,
  cloud_media_url text not null,
  client_phone text,
  assigned_member_email text,
  status text not null default 'pending_approval'
    check (status in ('queued', 'rendering', 'pending_approval', 'approved', 'published', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.nexora_sentinel_state (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.nexora_profiles enable row level security;
alter table public.nexora_publish_jobs enable row level security;
alter table public.nexora_sentinel_state enable row level security;

drop policy if exists "nexora_jobs_role_access" on public.nexora_publish_jobs;

create policy "nexora_jobs_role_access"
on public.nexora_publish_jobs
for select
using (
  exists (
    select 1 from public.nexora_profiles p
    where p.email = auth.jwt() ->> 'email'
      and (p.role = 'admin' or nexora_publish_jobs.assigned_member_email = p.email)
  )
);