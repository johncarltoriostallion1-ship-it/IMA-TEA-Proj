-- IMA Tea & Co. — store schema (products, orders, settings, admins)
-- Safe to re-run.

create extension if not exists pgcrypto;

-- ---------- Admins (by email; login via Supabase Auth) ----------
create table if not exists public.admins (
  email text primary key,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

-- ---------- Products ----------
create table if not exists public.products (
  id text primary key,                         -- slug, e.g. 'malunggay-vanilla'
  name text not null,
  sub text default '',
  category text not null default 'tea' check (category in ('tea','coffee')),
  description text default '',
  tagline text default '',
  features text[] default '{}',
  prepare text[] default '{}',
  enjoy text default '',
  label text default '',                       -- badge e.g. 'New', 'Signature'
  status text not null default 'available' check (status in ('available','coming_soon','hidden')),
  packs jsonb not null default '[]'::jsonb,    -- [{ "bags": 15, "price": 199 }, ...]
  images text[] default '{}',                  -- first = main image
  sort int not null default 0,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- ---------- Orders ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no bigint generated always as identity (start with 1001),
  customer_name text not null,
  phone text not null,
  email text default '',
  address text not null,
  city text default '',
  notes text default '',
  payment_method text not null default 'cod' check (payment_method in ('cod','gcash','maya','bank')),
  items jsonb not null,                        -- [{ product_id, name, bags, price, qty, line_total }]
  subtotal numeric(10,2) not null,
  status text not null default 'new' check (status in ('new','confirmed','paid','shipped','completed','cancelled')),
  admin_notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);

-- ---------- Settings (contact, delivery, announcement) ----------
create table if not exists public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------- updated_at triggers ----------
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();
drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();
drop trigger if exists settings_touch on public.settings;
create trigger settings_touch before update on public.settings for each row execute function public.touch_updated_at();

-- ---------- Row Level Security ----------
alter table public.admins   enable row level security;
alter table public.products enable row level security;
alter table public.orders   enable row level security;
alter table public.settings enable row level security;

drop policy if exists "admins read self"     on public.admins;
drop policy if exists "admins manage"        on public.admins;
create policy "admins manage" on public.admins for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "products public read" on public.products;
drop policy if exists "products admin write" on public.products;
create policy "products public read" on public.products for select using (status <> 'hidden' or public.is_admin());
create policy "products admin write" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "orders admin all" on public.orders;
create policy "orders admin all" on public.orders for all to authenticated using (public.is_admin()) with check (public.is_admin());
-- (customers never touch the table directly; they use place_order() below)

drop policy if exists "settings public read" on public.settings;
drop policy if exists "settings admin write" on public.settings;
create policy "settings public read" on public.settings for select using (true);
create policy "settings admin write" on public.settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- Checkout: prices are always taken from the database ----------
create or replace function public.place_order(customer jsonb, cart jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  it jsonb; p record; pack jsonb; qty int; line numeric; total numeric := 0;
  items jsonb := '[]'::jsonb; new_no bigint; new_id uuid;
begin
  if coalesce(trim(customer->>'name'),'') = '' or coalesce(trim(customer->>'phone'),'') = '' or coalesce(trim(customer->>'address'),'') = '' then
    raise exception 'Please fill in your name, phone and address.';
  end if;
  if jsonb_typeof(cart) <> 'array' or jsonb_array_length(cart) = 0 then
    raise exception 'Your cart is empty.';
  end if;
  for it in select * from jsonb_array_elements(cart) loop
    select * into p from products where id = it->>'product_id' and status = 'available';
    if not found then raise exception 'A product in your cart is not available.'; end if;
    select x into pack from jsonb_array_elements(p.packs) x where (x->>'bags')::int = (it->>'bags')::int limit 1;
    if pack is null then raise exception 'Pack size not available for %.', p.name; end if;
    qty := greatest(1, least(50, coalesce((it->>'qty')::int, 1)));
    line := (pack->>'price')::numeric * qty;
    total := total + line;
    items := items || jsonb_build_object('product_id', p.id, 'name', p.name, 'bags', (pack->>'bags')::int,
                                         'price', (pack->>'price')::numeric, 'qty', qty, 'line_total', line);
  end loop;
  insert into orders (customer_name, phone, email, address, city, notes, payment_method, items, subtotal)
  values (left(customer->>'name',120), left(customer->>'phone',40), left(coalesce(customer->>'email',''),160),
          left(customer->>'address',400), left(coalesce(customer->>'city',''),120), left(coalesce(customer->>'notes',''),600),
          coalesce(nullif(customer->>'payment_method',''),'cod'), items, total)
  returning order_no, id into new_no, new_id;
  return jsonb_build_object('order_no', new_no, 'subtotal', total);
end $$;
revoke all on function public.place_order(jsonb, jsonb) from public;
grant execute on function public.place_order(jsonb, jsonb) to anon, authenticated;

-- ---------- Storage bucket for product photos ----------
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;
drop policy if exists "product images public read" on storage.objects;
drop policy if exists "product images admin write" on storage.objects;
drop policy if exists "product images admin update" on storage.objects;
drop policy if exists "product images admin delete" on storage.objects;
create policy "product images public read"  on storage.objects for select using (bucket_id = 'product-images');
create policy "product images admin write"  on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and public.is_admin());
create policy "product images admin update" on storage.objects for update to authenticated using (bucket_id = 'product-images' and public.is_admin());
create policy "product images admin delete" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and public.is_admin());

-- ---------- Seed data ----------
insert into public.admins (email) values ('johncarltorio.stallion2@gmail.com') on conflict do nothing;

insert into public.products (id, name, sub, category, description, tagline, features, prepare, enjoy, label, status, packs, images, sort) values
('malunggay-vanilla','Malunggay Herbal Tea','with a hint of Vanilla','tea',
 'A naturally comforting herbal infusion crafted from malunggay leaves with a subtle vanilla aroma. Enjoy a warm, soothing cup or a refreshing iced tea as part of your everyday tea ritual.',
 'No added sugar. Naturally herbal. Enjoy your way.',
 array['Made from caffeine-free malunggay leaves','No added sugar','A convenient way to enjoy malunggay leaves','Enjoy hot or iced','A comforting beverage for your daily routine'],
 array['1 tea bag per cup (200–250 ml water)','Steep for 3–5 minutes in hot water','Enjoy 1 cup daily to start; if tolerated, up to 2 cups daily','Best enjoyed in the morning or afternoon','May be enjoyed with or after meals; if you have a sensitive stomach, avoid taking it on an empty stomach'],
 'Enjoy it warm and soothing, or pour it over ice for a refreshing iced tea.','Signature','available',
 '[{"bags":15,"price":199},{"bags":30,"price":299},{"bags":60,"price":599}]',
 array['assets/p-vanilla-front.webp','assets/p-vanilla-back.webp','assets/hero-forest.webp'], 1),
('malunggay-guyabano','Malunggay + Guyabano','Herbal Tea','tea',
 'A naturally comforting herbal blend of malunggay leaves and guyabano, crafted for a refreshing and enjoyable everyday tea experience.',
 'No added sugar. Naturally herbal. Enjoy hot or iced.',
 array['No added sugar','Naturally herbal','Enjoy hot or iced'],
 array['Steep 1 tea bag in 200–250 ml hot water for 3–5 minutes','Best time to enjoy: anytime, morning or afternoon','Enjoy with or after meals'],
 'Add honey to taste, mix with juice, or enjoy chilled over ice.','New','available',
 '[{"bags":15,"price":199},{"bags":30,"price":299},{"bags":60,"price":599}]',
 array['assets/p-guyabano-front.webp','assets/p-guyabano-back.webp','assets/p-guyabano.webp'], 2),
('pure-rice-coffee','Pure Rice Coffee','Caffeine-free coffee alternative','coffee',
 'A comforting coffee alternative made from carefully roasted rice, delivering a rich, toasted aroma and a naturally smooth, earthy flavor. Enjoy the warmth and familiar comfort of a coffee-like drink without caffeine.',
 '100% roasted rice. No coffee beans. No added sugar.',
 array['100% roasted rice','Naturally caffeine-free','No coffee beans','No added sugar','A warm, comforting coffee alternative'],
 array['Steep 1 tea bag in 200–250 ml hot water for 3–5 minutes','Steep longer for a stronger roasted flavor'],
 'Enjoy hot, iced, or add milk, honey, or your preferred sweetener.','Coming Soon','coming_soon','[]','{}', 3),
('rice-coffee-malunggay','Rice Coffee with Malunggay','Roasted rice + malunggay','coffee',
 'A unique blend of roasted rice and malunggay, combining the rich, comforting aroma of roasted rice with the earthy character of malunggay. A caffeine-free alternative for those who enjoy a warm, nourishing-style beverage as part of their everyday routine.',
 'Roasted rice and malunggay. No added sugar.',
 array['Roasted rice blended with malunggay','Made without caffeinated ingredients','No added sugar','A distinctive roasted and herbal flavor','Enjoy hot or iced'],
 array['Steep 1 tea bag in 200–250 ml hot water for 3–5 minutes'],
 'Enjoy it plain, with honey, milk, or your preferred sweetener.','Coming Soon','coming_soon','[]','{}', 4)
on conflict (id) do nothing;

insert into public.settings (key, value) values
('contact',  '{"viber":"0921 332 5766","email":"","address":"","hours":"Mon–Sat · 9:00 AM – 6:00 PM","facebook":"https://www.facebook.com/profile.php?id=61596556745604","instagram":"","tiktok":""}'),
('delivery', '{"free_minimum":1500,"announcement":"Complimentary delivery within Metro Manila on orders above ₱1,500"}'),
('payments', '{"cod":true,"gcash":true,"maya":false,"bank":false,"gcash_number":"","gcash_name":""}')
on conflict (key) do nothing;
