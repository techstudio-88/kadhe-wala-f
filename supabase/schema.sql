-- Khanak — Supabase schema (run in Supabase SQL Editor, or via migration)
-- The app works without these tables; when NEXT_PUBLIC_SUPABASE_URL +
-- SUPABASE_SERVICE_ROLE_KEY are set, /api/orders and /api/samples mirror
-- rows here in addition to localStorage persistence.

create table if not exists public.khanak_orders (
  id text primary key,
  customer_name text not null,
  phone text not null,
  address text not null,
  pincode text not null,
  city text not null,
  payment text not null check (payment in ('UPI', 'COD', 'Card')),
  total numeric not null,
  items jsonb not null default '[]'::jsonb,
  hub text,
  has_custom boolean not null default false,
  status text not null default 'CONFIRMED',
  created_at timestamptz not null default now()
);

create table if not exists public.khanak_sample_requests (
  ref text primary key,
  boutique text not null,
  owner text default '',
  phone text not null,
  city text not null,
  interest text not null,
  quantity int not null default 0,
  status text not null default 'KARKHANA_CALLBACK_QUEUED',
  created_at timestamptz not null default now()
);

create index if not exists khanak_orders_created_idx on public.khanak_orders (created_at desc);
create index if not exists khanak_samples_phone_idx on public.khanak_sample_requests (phone);

-- Demo-friendly RLS: service-role key bypasses RLS anyway. These policies
-- let the anon publishable key insert/read for local dev only.
-- Tighten before production with proper auth-based policies.
alter table public.khanak_orders enable row level security;
alter table public.khanak_sample_requests enable row level security;

drop policy if exists "anon demo all orders" on public.khanak_orders;
create policy "anon demo all orders" on public.khanak_orders
  for all to anon using (true) with check (true);

drop policy if exists "anon demo all samples" on public.khanak_sample_requests;
create policy "anon demo all samples" on public.khanak_sample_requests
  for all to anon using (true) with check (true);
