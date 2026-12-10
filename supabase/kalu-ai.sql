-- ============================================================
-- KALU AI — Phase 2 database additions (run when Phase 2 starts;
-- Phase 1 works without this file). Run in Supabase SQL Editor.
-- ============================================================

-- Owner-editable AI knowledge ("trained by me"): Haabishan edits these rows
-- in admin; active rows are added to the AI's system prompt server-side.
create table if not exists public.ai_knowledge (
  id uuid primary key default gen_random_uuid(),
  category text not null,           -- brand | fabric | colour | fit | style | rules
  title text not null,
  body text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Recommendation feedback (like/dislike) for continuous personalisation.
create table if not exists public.ai_feedback (
  id uuid primary key default gen_random_uuid(),
  session_ref text,                 -- anonymous session id, no personal data
  product_id uuid references public.products(id) on delete set null,
  rating int check (rating in (-1, 1)),
  comment text,
  created_at timestamptz not null default now()
);

alter table public.ai_knowledge enable row level security;
alter table public.ai_feedback enable row level security;

-- Owner (authenticated) manages knowledge; nobody else reads it directly —
-- the chat API route reads it server-side once a read policy is added for
-- the service role. Keep it private by default.
drop policy if exists "owner manages ai_knowledge" on public.ai_knowledge;
create policy "owner manages ai_knowledge"
  on public.ai_knowledge for all
  to authenticated using (true) with check (true);

-- Anyone may leave feedback; only the owner can read it.
drop policy if exists "public inserts ai_feedback" on public.ai_feedback;
create policy "public inserts ai_feedback"
  on public.ai_feedback for insert
  to anon, authenticated with check (true);

drop policy if exists "owner reads ai_feedback" on public.ai_feedback;
create policy "owner reads ai_feedback"
  on public.ai_feedback for select
  to authenticated using (true);

-- Later, when real stock is entered, product colour HEX codes:
-- alter table public.products add column if not exists colour_hex jsonb;
