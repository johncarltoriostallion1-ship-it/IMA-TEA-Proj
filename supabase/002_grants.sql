-- Table privileges for the Data API (Row Level Security still decides which rows each user can see/change)
grant usage on schema public to anon, authenticated;
grant select on public.products, public.settings to anon;
grant select, insert, update, delete on public.products, public.orders, public.settings, public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.place_order(jsonb, jsonb) to anon, authenticated;
