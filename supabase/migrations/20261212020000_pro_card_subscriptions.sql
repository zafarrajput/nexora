create table if not exists public.nexora_pro_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_email text not null unique,
  plan_tier text not null default 'pro_monthly',
  amount_usd numeric(10,2) not null default 19.00,
  payment_method text not null default 'card',
  card_last4 text,
  stripe_session_id text,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

alter table public.nexora_pro_subscriptions enable row level security;
drop policy if exists "Service role full access on nexora_pro_subscriptions" on public.nexora_pro_subscriptions;
create policy "Service role full access on nexora_pro_subscriptions"
  on public.nexora_pro_subscriptions for all using (true) with check (true);
