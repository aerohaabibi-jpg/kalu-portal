-- ============================================================
-- KALU Portal — fix admin save permissions (2026-12-10)
-- Symptom: admin lists Products (0)/Collections (0) and product
-- saves silently fail, while the tables hold 16 products / 4
-- collections. This script is idempotent and safe to re-run:
-- it (re)grants table privileges and (re)creates the RLS
-- policies from schema.sql under their canonical names.
-- Run in Supabase Dashboard > SQL Editor.
-- ============================================================

-- Table privileges (RLS policies alone are not enough; the
-- anon/authenticated roles also need GRANTs).
grant usage on schema public to anon, authenticated;
grant select on public.collections, public.products, public.settings to anon, authenticated;
grant insert on public.orders, public.order_items, public.newsletter_subscribers, public.style_profiles to anon, authenticated;
grant select, insert, update, delete on
  public.collections, public.products, public.customers, public.orders,
  public.order_items, public.newsletter_subscribers, public.style_profiles,
  public.settings
  to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Canonical RLS policies (drop any earlier variants first).
drop policy if exists "admin write collections" on public.collections;
drop policy if exists "admin write products" on public.products;

drop policy if exists "public read collections" on public.collections;
create policy "public read collections" on public.collections for select using (is_active = true);
drop policy if exists "admin manage collections" on public.collections;
create policy "admin manage collections" on public.collections for all to authenticated using (true) with check (true);

drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products for select using (is_active = true);
drop policy if exists "admin manage products" on public.products;
create policy "admin manage products" on public.products for all to authenticated using (true) with check (true);

drop policy if exists "public insert orders" on public.orders;
create policy "public insert orders" on public.orders for insert with check (true);
drop policy if exists "admin read orders" on public.orders;
create policy "admin read orders" on public.orders for select to authenticated using (true);
drop policy if exists "admin update orders" on public.orders;
create policy "admin update orders" on public.orders for update to authenticated using (true) with check (true);

drop policy if exists "public insert order items" on public.order_items;
create policy "public insert order items" on public.order_items for insert with check (true);
drop policy if exists "admin read order items" on public.order_items;
create policy "admin read order items" on public.order_items for select to authenticated using (true);

drop policy if exists "public insert subscribers" on public.newsletter_subscribers;
create policy "public insert subscribers" on public.newsletter_subscribers for insert with check (true);
drop policy if exists "admin read subscribers" on public.newsletter_subscribers;
create policy "admin read subscribers" on public.newsletter_subscribers for select to authenticated using (true);

drop policy if exists "public read settings" on public.settings;
create policy "public read settings" on public.settings for select using (true);
drop policy if exists "admin manage settings" on public.settings;
create policy "admin manage settings" on public.settings for all to authenticated using (true) with check (true);

drop policy if exists "admin manage customers" on public.customers;
create policy "admin manage customers" on public.customers for all to authenticated using (true) with check (true);
drop policy if exists "admin manage style profiles" on public.style_profiles;
create policy "admin manage style profiles" on public.style_profiles for all to authenticated using (true) with check (true);
drop policy if exists "public insert style profiles" on public.style_profiles;
create policy "public insert style profiles" on public.style_profiles for insert with check (true);

-- Verify:
select tablename, policyname, cmd, roles from pg_policies
where schemaname = 'public' order by tablename, policyname;
