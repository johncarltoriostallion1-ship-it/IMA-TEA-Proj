-- POS: in-person sales (bazaars / events) saved alongside online orders
alter table public.orders add column if not exists source text not null default 'online';
alter table public.orders drop constraint if exists orders_source_check;
alter table public.orders add constraint orders_source_check check (source in ('online','pos'));
alter table public.orders drop constraint if exists orders_payment_method_check;
alter table public.orders add constraint orders_payment_method_check check (payment_method in ('cod','gcash','maya','bank','cash','qr'));
create index if not exists orders_source_idx on public.orders (source, created_at desc);
select column_name, data_type, column_default from information_schema.columns where table_name='orders' and column_name='source';
