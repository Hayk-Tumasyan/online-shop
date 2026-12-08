create table public.products (
  id integer primary key,
  name text not null,
  description text not null,
  price_cents integer not null check (price_cents >= 0),
  original_price_cents integer not null check (original_price_cents >= price_cents),
  rating numeric(3,2) not null,
  stock integer not null check (stock >= 0),
  brand text not null,
  category text not null,
  image text not null,
  active boolean not null default true
);

create table public.cart_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id integer not null references public.products(id),
  quantity integer not null check (quantity between 1 and 99),
  primary key (user_id, product_id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  subtotal_cents integer not null check (subtotal_cents >= 0),
  shipping_cents integer not null check (shipping_cents >= 0),
  total_cents integer not null check (total_cents >= 0),
  stripe_session_id text unique,
  created_at timestamptz not null default now()
);

create table public.order_items (
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id integer not null references public.products(id),
  name text not null,
  unit_price_cents integer not null,
  quantity integer not null check (quantity > 0),
  primary key (order_id, product_id)
);

alter table public.products enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "Public catalog" on public.products for select to anon, authenticated using (active);
create policy "Own cart select" on public.cart_items for select to authenticated using ((select auth.uid()) = user_id);
create policy "Own cart insert" on public.cart_items for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Own cart update" on public.cart_items for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own cart delete" on public.cart_items for delete to authenticated using ((select auth.uid()) = user_id);
create policy "Own orders select" on public.orders for select to authenticated using ((select auth.uid()) = user_id);
create policy "Own order items select" on public.order_items for select to authenticated using (exists (select 1 from public.orders where id = order_id and user_id = (select auth.uid())));

create index orders_user_created_idx on public.orders (user_id, created_at desc);
