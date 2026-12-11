-- KALU customizations: customer choices from The Details / Customize page.
-- Run once in Supabase SQL Editor.
create table if not exists public.customizations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  customer_name text not null,
  phone text not null,
  product_name text,
  collar_type text,
  button_style text,
  button_colour text,
  gurkha_stripes text,
  buckle_colour text,
  message text,
  status text not null default 'new'
);
alter table public.customizations enable row level security;
drop policy if exists "public insert customizations" on public.customizations;
create policy "public insert customizations" on public.customizations
  for insert to anon, authenticated with check (true);
drop policy if exists "admin manage customizations" on public.customizations;
create policy "admin manage customizations" on public.customizations
  for all to authenticated using (true) with check (true);
grant insert on public.customizations to anon, authenticated;
grant select, insert, update, delete on public.customizations to authenticated;
