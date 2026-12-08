create schema if not exists private;
create table private.checkout_config (id boolean primary key default true check (id), secret text not null);
revoke all on schema private from public, anon, authenticated;
revoke all on private.checkout_config from public, anon, authenticated;

create or replace function public.create_checkout_order(shared_secret text, customer_id uuid, cart jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  order_id uuid;
  subtotal integer := 0;
  shipping integer;
  entry jsonb;
  product_row public.products%rowtype;
  qty integer;
  lines jsonb := '[]'::jsonb;
begin
  if not exists (select 1 from private.checkout_config where secret = shared_secret) then
    raise exception 'Unauthorized';
  end if;
  if customer_id is null or jsonb_typeof(cart) <> 'array' or jsonb_array_length(cart) = 0 or jsonb_array_length(cart) > 50 then
    raise exception 'Invalid cart';
  end if;
  for entry in select value from jsonb_array_elements(cart) loop
    if not (entry ? 'productId' and entry ? 'quantity') or (entry->>'quantity') !~ '^[0-9]+$' or (entry->>'productId') !~ '^[0-9]+$' then
      raise exception 'Invalid cart item';
    end if;
    qty := (entry->>'quantity')::integer;
    select * into product_row from public.products where id = (entry->>'productId')::integer and active;
    if not found or qty < 1 or qty > 99 or qty > product_row.stock then
      raise exception 'Product unavailable or quantity exceeds stock';
    end if;
    if lines @> jsonb_build_array(jsonb_build_object('product_id', product_row.id)) then
      raise exception 'Duplicate product';
    end if;
    subtotal := subtotal + product_row.price_cents * qty;
    lines := lines || jsonb_build_array(jsonb_build_object('product_id', product_row.id, 'name', product_row.name, 'unit_price_cents', product_row.price_cents, 'quantity', qty));
  end loop;
  shipping := case when subtotal >= 10000 then 0 else 699 end;
  insert into public.orders (user_id, subtotal_cents, shipping_cents, total_cents)
  values (customer_id, subtotal, shipping, subtotal + shipping) returning id into order_id;
  insert into public.order_items (order_id, product_id, name, unit_price_cents, quantity)
  select order_id, (value->>'product_id')::integer, value->>'name', (value->>'unit_price_cents')::integer, (value->>'quantity')::integer
  from jsonb_array_elements(lines);
  return jsonb_build_object('orderId', order_id, 'lines', lines, 'shippingCents', shipping, 'totalCents', subtotal + shipping);
end $$;

create or replace function public.attach_checkout_session(shared_secret text, target_order_id uuid, target_session_id text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from private.checkout_config where secret = shared_secret) then raise exception 'Unauthorized'; end if;
  update public.orders set stripe_session_id = target_session_id where id = target_order_id and status = 'pending' and stripe_session_id is null;
  if not found then raise exception 'Order not available'; end if;
end $$;

create or replace function public.complete_checkout_order(shared_secret text, target_session_id text, paid_cents integer)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from private.checkout_config where secret = shared_secret) then raise exception 'Unauthorized'; end if;
  update public.orders set status = 'paid' where stripe_session_id = target_session_id and total_cents = paid_cents and status in ('pending', 'paid');
  if not found then raise exception 'Order or amount mismatch'; end if;
end $$;

revoke all on function public.create_checkout_order(text, uuid, jsonb) from public;
revoke all on function public.attach_checkout_session(text, uuid, text) from public;
revoke all on function public.complete_checkout_order(text, text, integer) from public;
grant execute on function public.create_checkout_order(text, uuid, jsonb) to anon;
grant execute on function public.attach_checkout_session(text, uuid, text) to anon;
grant execute on function public.complete_checkout_order(text, text, integer) to anon;
