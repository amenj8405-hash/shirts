-- Dreamframe shops: orders table for customer accounts.
-- Run this once in Supabase: SQL Editor > New query > paste > Run.
-- It is safe to run again.

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  shop text not null check (shop in ('art', 'shirts')),
  summary text not null check (char_length(summary) <= 200),
  amount numeric(10, 2) check (amount >= 0 and amount <= 10000),
  status text not null default 'unpaid' check (status in ('unpaid', 'paid')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

alter table public.orders enable row level security;

drop policy if exists "read own orders" on public.orders;
create policy "read own orders" on public.orders
  for select using (auth.uid() = user_id);

drop policy if exists "insert own orders" on public.orders;
create policy "insert own orders" on public.orders
  for insert with check (auth.uid() = user_id);

drop policy if exists "update own orders" on public.orders;
create policy "update own orders" on public.orders
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Customers cannot delete orders. The owner sees all orders in the Supabase
-- dashboard (Table Editor > orders).
