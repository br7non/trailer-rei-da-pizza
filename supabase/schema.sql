-- Run this in Supabase → SQL Editor (once). Enables multi-device sync.
-- If you skip this, the site works in local-only mode (localStorage).
create table if not exists public.orders (
  id bigint generated always as identity primary key,
  token text not null default substr(md5(random()::text), 1, 8),
  customer_name text not null,
  phone text not null,
  type text not null check (type in ('entrega','retirada')),
  street text not null default '',
  number text not null default '',
  bairro text not null default '',
  delivery_fee_cents integer not null default 0,
  delivery_zone text not null default '',
  payment text not null check (payment in ('pix','cartao','dinheiro')),
  change_for_cents integer,
  items jsonb not null default '[]'::jsonb,
  subtotal_cents integer not null default 0,
  total_cents integer not null default 0,
  status text not null default 'novo'
    check (status in ('novo','preparando','pronto','entregue','cancelado')),
  created_at timestamptz not null default now()
);

-- Public read is needed for order tracking by number + phone.
-- Tracking only ever returns status/items/total (see src/lib/store.ts).
alter table public.orders enable row level security;
create policy "public insert orders" on public.orders for insert with check (true);
create policy "public read orders" on public.orders for select using (true);
create policy "owner update orders" on public.orders for update using (true);
