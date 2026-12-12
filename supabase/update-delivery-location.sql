-- Customer delivery-location update: only with matching order code + phone,
-- and only before dispatch (pending/confirmed).
create or replace function public.update_delivery_location(
  p_code text, p_phone text, p_address text, p_city text, p_district text, p_notes text
) returns boolean
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if length(trim(coalesce(p_address,''))) < 5 or length(trim(coalesce(p_city,''))) < 2 then
    return false;
  end if;
  update public.orders
     set address_line = trim(p_address),
         city = trim(p_city),
         district = coalesce(nullif(trim(coalesce(p_district,'')), ''), district),
         notes = coalesce(nullif(trim(coalesce(p_notes,'')), ''), notes)
   where order_code = upper(trim(p_code))
     and phone = trim(p_phone)
     and status in ('pending','confirmed');
  get diagnostics n = row_count;
  return n > 0;
end $$;
grant execute on function public.update_delivery_location(text,text,text,text,text,text) to anon, authenticated;
