-- ============================================================
-- KALU Portal — direct photo upload for products (2026-12-11)
-- Creates a public Supabase Storage bucket "product-images".
-- Anyone can VIEW product photos; only the signed-in owner can
-- upload/replace/delete them. Run in Supabase SQL Editor once.
-- ============================================================

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "public read product images" on storage.objects;
create policy "public read product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "owner upload product images" on storage.objects;
create policy "owner upload product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "owner update product images" on storage.objects;
create policy "owner update product images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images')
  with check (bucket_id = 'product-images');

drop policy if exists "owner delete product images" on storage.objects;
create policy "owner delete product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images');
