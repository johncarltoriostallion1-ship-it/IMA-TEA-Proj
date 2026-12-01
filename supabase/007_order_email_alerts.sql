-- New-order email alerts via Brevo (API key stored in Vault as 'brevo_api_key')
create extension if not exists pg_net with schema extensions;

create or replace function public.html_esc(t text) returns text language sql immutable as $$
  select replace(replace(replace(replace(coalesce(t,''),'&','&amp;'),'<','&lt;'),'>','&gt;'),'"','&quot;')
$$;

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
    case when coalesce(o.notes,'') <> '' then '<p style="margin:8px 0 0;font-size:14px"><b>Notes:</b> ' || html_esc(o.notes) || '</p>' else '' end);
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
revoke all on function public.send_order_email(public.orders, boolean) from public, anon, authenticated;

create or replace function public.notify_new_order() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(new.source, 'online') <> 'pos' then
    begin perform public.send_order_email(new, false);
    exception when others then raise warning 'order email failed: %', sqlerrm; end;
  end if;
  return new;
end $$;

drop trigger if exists orders_email_alert on public.orders;
create trigger orders_email_alert after insert on public.orders for each row execute function public.notify_new_order();

-- Test: re-send the latest website order as a [TEST] alert
select public.send_order_email(o, true) as request_id from public.orders o where coalesce(o.source,'online') <> 'pos' order by created_at desc limit 1;
