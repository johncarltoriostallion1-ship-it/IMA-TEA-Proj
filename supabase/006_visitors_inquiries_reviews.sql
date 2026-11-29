-- ---------- Visitors (anonymous page views) ----------
create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  visitor text not null,
  path text not null,
  title text default '',
  product_id text default '',
  referrer text default '',
  device text default ''
);
create index if not exists page_views_created_idx on public.page_views (created_at desc);
alter table public.page_views enable row level security;
drop policy if exists "page views insert" on public.page_views;
drop policy if exists "page views admin read" on public.page_views;
create policy "page views insert" on public.page_views for insert to anon, authenticated
  with check (length(visitor) <= 64 and length(path) <= 300 and length(coalesce(title,'')) <= 200 and length(coalesce(referrer,'')) <= 200 and length(coalesce(device,'')) <= 20 and length(coalesce(product_id,'')) <= 80);
create policy "page views admin read" on public.page_views for select to authenticated using (public.is_admin());

-- ---------- Inquiries (contact + wholesale forms) ----------
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null default 'contact' check (kind in ('contact','wholesale')),
  name text not null, phone text default '', email text default '',
  business text default '', city text default '', topic text default '', message text default '',
  status text not null default 'new' check (status in ('new','handled')),
  admin_notes text default ''
);
create index if not exists inquiries_created_idx on public.inquiries (created_at desc);
alter table public.inquiries enable row level security;
drop policy if exists "inquiries insert" on public.inquiries;
drop policy if exists "inquiries admin all" on public.inquiries;
create policy "inquiries insert" on public.inquiries for insert to anon, authenticated
  with check (status = 'new' and length(name) between 1 and 120 and length(coalesce(message,'')) <= 4000);
create policy "inquiries admin all" on public.inquiries for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- Reviews (approved before showing) ----------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  product_id text not null references public.products(id) on delete cascade,
  name text not null, rating int not null check (rating between 1 and 5),
  body text not null default '',
  status text not null default 'pending' check (status in ('pending','approved','rejected'))
);
create index if not exists reviews_product_idx on public.reviews (product_id, status);
alter table public.reviews enable row level security;
drop policy if exists "reviews insert" on public.reviews;
drop policy if exists "reviews public read" on public.reviews;
drop policy if exists "reviews admin all" on public.reviews;
create policy "reviews insert" on public.reviews for insert to anon, authenticated
  with check (status = 'pending' and length(name) between 1 and 80 and length(body) between 3 and 2000);
create policy "reviews public read" on public.reviews for select using (status = 'approved' or public.is_admin());
create policy "reviews admin all" on public.reviews for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant insert on public.page_views, public.inquiries, public.reviews to anon, authenticated;
grant select on public.reviews to anon;
grant select, update, delete on public.page_views, public.inquiries, public.reviews to authenticated;
select 'ok' as done;
