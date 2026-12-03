-- 008: new checkout fields, PH mobile validation, anti-spam limit, QR receipt uploads, free shipping ₱1,000
alter table public.orders add column if not exists delivery jsonb not null default '{}'::jsonb;
alter table public.orders add column if not exists receipt_path text;

-- Private bucket for payment receipts (customers can upload, only admins can view)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 6291456, array['image/jpeg','image/png','image/webp','image/heic','image/heif','application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "receipts anyone upload" on storage.objects;
drop policy if exists "receipts admin read" on storage.objects;
drop policy if exists "receipts admin delete" on storage.objects;
create policy "receipts anyone upload" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'receipts' and name ~ '^r/[0-9a-f-]{36}\.(jpg|jpeg|png|webp|heic|heif|pdf)$');
create policy "receipts admin read" on storage.objects for select to authenticated using (bucket_id = 'receipts' and public.is_admin());
create policy "receipts admin delete" on storage.objects for delete to authenticated using (bucket_id = 'receipts' and public.is_admin());

create or replace function public.place_order(customer jsonb, cart jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  it jsonb; p record; pack jsonb; qty int; line numeric; total numeric := 0;
  items jsonb := '[]'::jsonb; new_no bigint; new_id uuid;
  ph text := regexp_replace(coalesce(customer->>'phone',''), '\D', '', 'g');
  pm text := coalesce(nullif(customer->>'payment_method',''),'cod');
  rc text := nullif(trim(coalesce(customer->>'receipt_path','')),'');
begin
  if coalesce(trim(customer->>'name'),'') = '' or coalesce(trim(customer->>'address'),'') = '' then
    raise exception 'Please fill in your name and address.';
  end if;
  if ph ~ '^639\d{9}$' then ph := '0' || substr(ph, 3); end if;
  if ph !~ '^09\d{9}$' then
    raise exception 'Please enter a valid mobile number (11 digits, e.g. 0917 123 4567).';
  end if;
  if (select count(*) from orders where regexp_replace(phone,'\D','','g') = ph and created_at > now() - interval '1 hour' and coalesce(source,'online') <> 'pos') >= 3 then
    raise exception 'Too many orders from this number in the last hour. Please message us on Viber.';
  end if;
  if pm not in ('cod','bank','gcash','maya') then raise exception 'Please choose a payment method.'; end if;
  if pm = 'bank' and rc is null then raise exception 'Please upload your payment receipt.'; end if;
  if rc is not null and rc !~ '^r/[0-9a-f-]{36}\.(jpg|jpeg|png|webp|heic|heif|pdf)$' then raise exception 'Invalid receipt file.'; end if;
  if jsonb_typeof(cart) <> 'array' or jsonb_array_length(cart) = 0 then raise exception 'Your cart is empty.'; end if;
  if jsonb_array_length(cart) > 30 then raise exception 'Too many items in one order.'; end if;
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
  insert into orders (customer_name, phone, email, address, city, notes, payment_method, items, subtotal, delivery, receipt_path)
  values (left(customer->>'name',120), substr(ph,1,4)||' '||substr(ph,5,3)||' '||substr(ph,8,4), left(coalesce(customer->>'email',''),160),
          left(customer->>'address',400), left(coalesce(customer->>'city',''),160), left(coalesce(customer->>'notes',''),600),
          pm, items, total,
          coalesce((select jsonb_object_agg(k, left(v #>> '{}', 160)) from jsonb_each(coalesce(customer->'delivery','{}'::jsonb)) as e(k, v)
                    where k in ('first_name','last_name','address','apartment','barangay','postal','city','region','country','marketing')), '{}'::jsonb),
          rc)
  returning order_no, id into new_no, new_id;
  return jsonb_build_object('order_no', new_no, 'subtotal', total);
end $$;
revoke all on function public.place_order(jsonb, jsonb) from public;
grant execute on function public.place_order(jsonb, jsonb) to anon, authenticated;

-- Free shipping minimum ₱1,000 + marquee messages
update public.settings set value = jsonb_set(coalesce(value,'{}'::jsonb), '{free_minimum}', '1000') where key = 'delivery';
update public.settings set value = jsonb_set(coalesce(value,'{}'::jsonb), '{announcement}', '"Free shipping on orders above ₱1,000 within Metro Manila"') where key = 'delivery';
insert into public.settings (key, value) values ('content', '{}'::jsonb) on conflict (key) do nothing;
update public.settings set value = jsonb_set(value, '{announcements}', '["Free shipping on orders above ₱1,000 within Metro Manila","No added sugar · Naturally herbal · Caffeine-free","New: IMA Rice Coffee, now in 20, 35 and 70 bags","Pay by Cash on Delivery or InstaPay QR","Every order personally confirmed on Viber"]'::jsonb) where key = 'content';

-- Order email: mention uploaded receipt
create or replace function public.send_order_email(o public.orders, is_test boolean default false)
returns bigint language plpgsql security definer set search_path = public, extensions as $$
declare
  k text; to_email text; rows text := ''; it jsonb; body text; subj text; req bigint;
  pay text := case o.payment_method when 'cod' then 'Cash on Delivery' when 'bank' then 'QR payment (InstaPay)' when 'gcash' then 'GCash' when 'maya' then 'Maya' else o.payment_method end;
begin
  select decrypted_secret into k from vault.decrypted_secrets where name = 'brevo_api_key' limit 1;
  if k is null then return null; end if;
  select coalesce(nullif(trim(value->>'email'),''), 'imateaco@gmail.com') into to_email from settings where key = 'contact';
  to_email := coalesce(to_email, 'imateaco@gmail.com');
  for it in select * from jsonb_array_elements(o.items) loop
    rows := rows || format('<tr><td style="padding:8px 0;border-bottom:1px solid #eee">%s× %s <span style="color:#888">· %s bags</span></td><td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right">₱%s</td></tr>',
      it->>'qty', html_esc(it->>'name'), it->>'bags', to_char((it->>'line_total')::numeric, 'FM999,999,990.00'));
  end loop;
  subj := (case when is_test then '[TEST] ' else '' end) || format('New order #%s — ₱%s from %s', o.order_no, to_char(o.subtotal,'FM999,999,990.00'), o.customer_name);
  body := format($h$<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#14201A">
<div style="background:#0F2C1C;color:#fff;padding:18px 22px;border-radius:10px 10px 0 0"><b style="letter-spacing:.12em">IMA TEA &amp; CO.</b><div style="color:#E2CB98;font-size:13px;margin-top:4px">%s</div></div>
<div style="border:1px solid #e8e2d4;border-top:none;padding:22px;border-radius:0 0 10px 10px">
<h2 style="margin:0 0 4px">Order #%s</h2><p style="margin:0 0 18px;color:#77806F">%s</p>
<table style="width:100%%;border-collapse:collapse;font-size:14px">%s<tr><td style="padding:12px 0 0"><b>Total</b></td><td style="padding:12px 0 0;text-align:right;font-size:18px"><b>₱%s</b></td></tr></table>
<h3 style="margin:22px 0 8px;font-size:14px;text-transform:uppercase;letter-spacing:.1em;color:#A8874B">Customer</h3>
<p style="margin:0;line-height:1.7;font-size:14px"><b>%s</b><br>📱 %s%s<br>📍 %s%s</p>
<p style="margin:14px 0 0;font-size:14px"><b>Payment:</b> %s</p>%s
<p style="margin:22px 0 0"><a href="https://imateaandco.vercel.app/admin.html#orders" style="background:#0F2C1C;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Open in admin</a></p>
<p style="margin:16px 0 0;color:#77806F;font-size:12px">Next step: message the customer on Viber to confirm the order and delivery.</p></div></div>$h$,
    case when is_test then 'TEST alert — this is how new orders will look' else 'You have a new order from the website' end,
    o.order_no, to_char(o.created_at at time zone 'Asia/Manila', 'Mon DD, YYYY · HH12:MI AM'), rows, to_char(o.subtotal,'FM999,999,990.00'),
    html_esc(o.customer_name), html_esc(o.phone), case when coalesce(o.email,'') <> '' then '<br>✉️ ' || html_esc(o.email) else '' end,
    html_esc(o.address), case when coalesce(o.city,'') <> '' then ', ' || html_esc(o.city) else '' end, pay,
    case when coalesce(o.notes,'') <> '' then '<p style="margin:8px 0 0;font-size:14px"><b>Notes:</b> ' || html_esc(o.notes) || '</p>' else '' end
    || case when o.receipt_path is not null then '<p style="margin:12px 0 0;padding:10px 12px;background:#E3F2DC;color:#2E6B1E;border-radius:8px;font-size:14px">🧾 <b>Payment receipt uploaded.</b> Open the order in the admin to view it, then check your bank app before shipping.</p>' else '' end);
  select net.http_post(
    url := 'https://api.brevo.com/v3/smtp/email',
    headers := jsonb_build_object('api-key', k, 'Content-Type', 'application/json', 'accept', 'application/json'),
    body := jsonb_build_object(
      'sender', jsonb_build_object('name', 'IMA Tea Orders', 'email', 'johncarltorio.stallion1@gmail.com'),
      'to', jsonb_build_array(jsonb_build_object('email', to_email, 'name', 'IMA Tea & Co.')),
      'subject', subj, 'htmlContent', body)
      || case when coalesce(o.email,'') ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then jsonb_build_object('replyTo', jsonb_build_object('email', o.email, 'name', o.customer_name)) else '{}'::jsonb end
  ) into req;
  return req;
end $$;

select 'ok' as result;
