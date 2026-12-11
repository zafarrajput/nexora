-- NEXORA Enterprise Row-Level Security (RLS) Policies
-- Owner Email: zafarrajput@gmail.com

-- 1. Add optional owner_id column to mcn_channels so every creator's channel is isolated to their own account
alter table public.mcn_channels
  add column if not exists owner_id uuid references auth.users(id) on delete cascade default auth.uid();

-- 2. Enable RLS on all core tables
alter table public.brain_state enable row level security;
alter table public.shield_state enable row level security;
alter table public.mcn_channels enable row level security;

-- 3. Drop old policies if re-running
drop policy if exists "Authenticated read brain_state" on public.brain_state;
drop policy if exists "Owner manage brain_state" on public.brain_state;
drop policy if exists "Authenticated read shield_state" on public.shield_state;
drop policy if exists "Owner manage shield_state" on public.shield_state;
drop policy if exists "Users read own or unassigned mcn_channels" on public.mcn_channels;
drop policy if exists "Users insert own mcn_channels" on public.mcn_channels;
drop policy if exists "Users update own mcn_channels" on public.mcn_channels;
drop policy if exists "Users delete own mcn_channels" on public.mcn_channels;

-- 4. brain_state: Logged-in users can read insights; ONLY Owner can write/alter
create policy "Authenticated read brain_state"
  on public.brain_state for select
  to authenticated
  using (true);

create policy "Owner manage brain_state"
  on public.brain_state for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'zafarrajput@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'zafarrajput@gmail.com');

-- 5. shield_state: Logged-in users can view shield status; ONLY Owner can change shield mode or logs
create policy "Authenticated read shield_state"
  on public.shield_state for select
  to authenticated
  using (true);

create policy "Owner manage shield_state"
  on public.shield_state for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'zafarrajput@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'zafarrajput@gmail.com');

-- 6. mcn_channels: Zero-friction self-serve for users (isolated per user), full visibility for Owner
create policy "Users read own or unassigned mcn_channels"
  on public.mcn_channels for select
  to authenticated
  using (
    owner_id = auth.uid()
    or owner_id is null
    or (auth.jwt() ->> 'email') = 'zafarrajput@gmail.com'
  );

create policy "Users insert own mcn_channels"
  on public.mcn_channels for insert
  to authenticated
  with check (
    owner_id = auth.uid()
    or (auth.jwt() ->> 'email') = 'zafarrajput@gmail.com'
  );

create policy "Users update own mcn_channels"
  on public.mcn_channels for update
  to authenticated
  using (
    owner_id = auth.uid()
    or (auth.jwt() ->> 'email') = 'zafarrajput@gmail.com'
  )
  with check (
    owner_id = auth.uid()
    or (auth.jwt() ->> 'email') = 'zafarrajput@gmail.com'
  );

create policy "Users delete own mcn_channels"
  on public.mcn_channels for delete
  to authenticated
  using (
    owner_id = auth.uid()
    or (auth.jwt() ->> 'email') = 'zafarrajput@gmail.com'
  );
