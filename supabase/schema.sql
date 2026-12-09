-- ============================================================
-- KALU Portal — Supabase database setup
-- Run this whole file once: Supabase Dashboard > SQL Editor > New query > Paste > Run.
-- It creates the tables, the security rules (RLS) and demo seed data.
-- Safe to re-run: tables are created only if missing; seed rows are inserted only if empty.
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Collections ----------
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  tagline text,
  description text,
  image_url text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- Products ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null,
  description text,
  category text not null default 'Shirts',
  style text,
  gender text not null default 'men' check (gender in ('men','women','unisex')),
  collection_id uuid references public.collections(id) on delete set null,
  price_lkr int not null check (price_lkr >= 0),
  compare_at_lkr int,
  image_url text,
  colours text[] not null default '{}',
  sizes text[] not null default '{}',
  fabric text,
  fit text,
  care text,
  stock int not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Customers (optional profile records, created from orders / future accounts) ----------
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,
  full_name text,
  phone text,
  email text,
  address_line text,
  city text,
  district text,
  created_at timestamptz not null default now()
);
-- The "profiles" name is kept as a view for convenience.
create or replace view public.profiles as select * from public.customers;

-- ---------- Orders ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null,
  phone text not null,
  email text,
  address_line text not null,
  city text not null,
  district text,
  notes text,
  payment_method text not null default 'cod' check (payment_method in ('cod','bank_transfer')),
  subtotal_lkr int not null,
  delivery_fee_lkr int not null default 0,
  total_lkr int not null,
  status text not null default 'pending' check (status in ('pending','confirmed','dispatched','delivered','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  size text,
  colour text,
  quantity int not null check (quantity > 0),
  unit_price_lkr int not null
);

-- ---------- Newsletter ----------
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

-- ---------- Personal style profiles (KALU Intelligence — Phase 3) ----------
create table if not exists public.style_profiles (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete cascade,
  email text,
  tone jsonb not null default '{}',
  fit jsonb not null default '{}',
  fabric jsonb not null default '{}',
  style jsonb not null default '{}',
  report jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Settings (key/value, e.g. delivery fee) ----------
create table if not exists public.settings (
  key text primary key,
  value text not null
);
insert into public.settings (key, value) values ('delivery_fee_lkr', '450')
on conflict (key) do nothing;

-- ============================================================
-- Row Level Security
-- Public (any visitor): read active products/collections/settings,
-- place orders, add order items, subscribe to the newsletter.
-- Admin (any logged-in Supabase Auth user — i.e. the owner account you create):
-- full manage access to products/collections/settings and read/update all orders.
-- ============================================================
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.style_profiles enable row level security;
alter table public.settings enable row level security;

drop policy if exists "public read collections" on public.collections;
create policy "public read collections" on public.collections for select using (is_active = true);
drop policy if exists "admin manage collections" on public.collections;
create policy "admin manage collections" on public.collections for all to authenticated using (true) with check (true);

drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products for select using (is_active = true);
drop policy if exists "admin manage products" on public.products;
create policy "admin manage products" on public.products for all to authenticated using (true) with check (true);
-- Note: checkout reduces stock after an order via the decrement_stock() function below.
-- Stock is also re-checked at checkout, so overselling is prevented at order time.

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

-- Order tracking + stock: orders stay private (admin-only reads, so customer
-- addresses are never exposed through the public key). Two safe helper functions
-- do the two public jobs instead:
--  * track_order(code, phone) returns ONLY status/total/date for the one order
--    that matches BOTH the order code and the phone number used at checkout.
--  * decrement_stock(product, qty) reduces stock after an order is placed.
create or replace function public.track_order(p_code text, p_phone text)
returns table (order_code text, status text, total_lkr int, created_at timestamptz, payment_method text)
language sql security definer set search_path = public as $$
  select o.order_code, o.status, o.total_lkr, o.created_at, o.payment_method
  from public.orders o
  where o.order_code = upper(trim(p_code)) and o.phone = trim(p_phone)
  limit 1;
$$;

create or replace function public.decrement_stock(p_product uuid, p_qty int)
returns void
language sql security definer set search_path = public as $$
  update public.products set stock = greatest(stock - p_qty, 0) where id = p_product;
$$;

-- ============================================================
-- Seed data — demo catalogue (men-led). Clearly demo products.
-- Only inserted when the tables are empty.
-- ============================================================
insert into public.collections (name, slug, tagline, description, image_url, sort_order)
select * from (values
  ('KALU ESSENTIALS','essentials','Timeless everyday clothing.','Everyday pieces built to last.','https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?q=80&w=900&auto=format&fit=crop',1),
  ('KALU AFTERHOURS','afterhours','Contemporary streetwear and expressive fashion.','Streetwear with an edge.','https://images.unsplash.com/photo-1523398002811-999ca8dec234?q=80&w=900&auto=format&fit=crop',2),
  ('KALU FORM','form','Refined smart casual and modern tailoring.','Smart casual, tailored for Sri Lanka.','https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=900&auto=format&fit=crop',3),
  ('KALU EXPERIMENTAL','experimental','Creative designs and limited-edition collections.','Limited runs and creative cuts.','https://images.unsplash.com/photo-1558769132-cb1aea458c5e?q=80&w=900&auto=format&fit=crop',4)
) as v(name, slug, tagline, description, image_url, sort_order)
where not exists (select 1 from public.collections);

insert into public.products (name, slug, description, category, style, gender, collection_id, price_lkr, image_url, colours, sizes, fabric, fit, care, stock, is_demo)
select v.name, v.slug, 'Demo product — replace with your real product description in Admin.', v.category, v.style, v.gender,
  (select id from public.collections where slug = v.col_slug), v.price,
  'https://images.unsplash.com/' || v.img || '?q=80&w=900&auto=format&fit=crop',
  v.colours, array['S','M','L','XL'], v.fabric, v.fit, 'Machine wash cold, line dry.', v.stock, true
from (values
  ('Ivory Linen Shirt','ivory-linen-shirt','Shirts','Linen Shirts','men','essentials',8900,'photo-1596755094514-f87e34085b2c',array['Ivory','Emerald','Charcoal'],'100% linen','Regular fit',24),
  ('Emerald Linen Shirt','emerald-linen-shirt','Shirts','Linen Shirts','men','essentials',9200,'photo-1602810318383-e386cc2a3ccf',array['Emerald'],'100% linen','Regular fit',18),
  ('Sand Linen Drawstring Pants','sand-linen-drawstring-pants','Pants','Linen Pants','men','essentials',9800,'photo-1624378439575-d8705ad7ae80',array['Sand','Charcoal'],'100% linen','Relaxed fit',16),
  ('Charcoal Linen Pants','charcoal-linen-pants','Pants','Linen Pants','men','essentials',9500,'photo-1473966968600-fa801b869a1a',array['Charcoal'],'100% linen','Regular fit',5),
  ('Classic Gurkha Pleated Pants','classic-gurkha-pleated-pants','Pants','Gurkha Pants','men','form',11500,'photo-1594633312681-425c7b97ccd1',array['Khaki','Charcoal'],'Cotton twill','High-rise pleated',12),
  ('Ivory Gurkha Pants','ivory-gurkha-pants','Pants','Gurkha Pants','men','form',11800,'photo-1584865288642-42078afe6942',array['Ivory'],'Cotton twill','High-rise pleated',9),
  ('Baggy Wide-Leg Pants','baggy-wide-leg-pants','Pants','Baggy Pants','men','afterhours',10200,'photo-1517438476312-10d79c077509',array['Charcoal','Olive'],'Cotton canvas','Baggy fit',14),
  ('Baggy Cargo Pants','baggy-cargo-pants','Pants','Baggy Pants','men','afterhours',10800,'photo-1541099649105-f69ad21f3246',array['Olive','Black'],'Cotton canvas','Baggy fit',11),
  ('Slim Fit Emerald Suit','slim-fit-emerald-suit','Suits','Slim Fit','men','form',28500,'photo-1594938298603-c8148c4dae35',array['Emerald'],'Wool blend','Slim fit',4),
  ('Slim Fit Chinos','slim-fit-chinos','Pants','Slim Fit','men','form',8400,'photo-1541099649105-f69ad21f3246',array['Charcoal','Sand'],'Cotton twill','Slim fit',20),
  ('Vintage Camp Collar Shirt','vintage-camp-collar-shirt','Shirts','Vintage & Old Fashion','men','experimental',8600,'photo-1523381210434-271e8be1f52b',array['Mustard','Ivory'],'Rayon','Relaxed fit',13),
  ('Vintage Pleated Trousers','vintage-pleated-trousers','Pants','Vintage & Old Fashion','men','experimental',9900,'photo-1552902865-b72c031ac5ea',array['Brown','Charcoal'],'Poly-viscose','Pleated fit',8),
  ('Emerald Tailored Blazer','emerald-tailored-blazer','Blazers','Slim Fit','unisex','form',19500,'photo-1507679799987-c73779587ccf',array['Emerald'],'Wool blend','Tailored fit',6),
  ('Ivory Wrap Dress','ivory-wrap-dress','Dresses',null,'women','essentials',12500,'photo-1595777457583-95e059d581b8',array['Ivory','Emerald'],'Linen blend','Wrap fit',10),
  ('Charcoal Overshirt — Unisex','charcoal-overshirt-unisex','Shirts',null,'unisex','afterhours',11000,'photo-1551028719-00167b16eac5',array['Charcoal'],'Cotton canvas','Oversized fit',15),
  ('Gold Accent Evening Dress','gold-accent-evening-dress','Dresses',null,'women','experimental',16800,'photo-1566174053879-31528523f8ae',array['Champagne'],'Satin blend','Evening fit',7)
) as v(name, slug, category, style, gender, col_slug, price, img, colours, fabric, fit, stock)
where not exists (select 1 from public.products);
