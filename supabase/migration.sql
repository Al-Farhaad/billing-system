create extension if not exists pgcrypto;

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  logo_url text,
  address text,
  city text,
  phone text,
  email text,
  tax_id text,
  invoice_prefix text not null default 'INV',
  next_invoice_number integer not null default 1,
  currency text not null default 'INR',
  tagline text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

create table if not exists public.shopkeepers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  shop_name text,
  phone text,
  address text,
  area text,
  credit_limit numeric(12, 2) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  brand_id uuid references public.brands(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  unit text not null,
  price_per_unit numeric(10, 2) not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  shopkeeper_id uuid not null references public.shopkeepers(id) on delete restrict,
  invoice_number text not null unique,
  invoice_date date not null default current_date,
  due_date date,
  subtotal numeric(12, 2) not null default 0,
  discount_type text not null default 'flat' check (discount_type in ('flat', 'percent')),
  discount_value numeric(10, 2) not null default 0,
  discount_amount numeric(10, 2) not null default 0,
  tax_rate numeric(5, 2) not null default 0,
  tax_amount numeric(10, 2) not null default 0,
  total_amount numeric(12, 2) not null default 0,
  amount_paid numeric(12, 2) not null default 0,
  amount_remaining numeric(12, 2) not null default 0,
  status text not null default 'draft' check (status in ('draft', 'sent', 'paid', 'partial', 'overdue')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_unit text not null,
  quantity numeric(10, 2) not null,
  unit_price numeric(10, 2) not null,
  total_price numeric(12, 2) not null,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  shopkeeper_id uuid not null references public.shopkeepers(id) on delete restrict,
  amount numeric(12, 2) not null,
  payment_date date not null default current_date,
  method text not null default 'cash' check (method in ('cash', 'bank_transfer', 'upi', 'cheque')),
  reference_number text,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists invoices_shopkeeper_id_idx on public.invoices(shopkeeper_id);
create index if not exists invoices_status_idx on public.invoices(status);
create index if not exists invoices_invoice_date_idx on public.invoices(invoice_date);
create index if not exists invoice_items_invoice_id_idx on public.invoice_items(invoice_id);
create index if not exists payments_invoice_id_idx on public.payments(invoice_id);
create index if not exists payments_shopkeeper_id_idx on public.payments(shopkeeper_id);

drop trigger if exists businesses_set_updated_at on public.businesses;
create trigger businesses_set_updated_at before update on public.businesses
for each row execute function public.handle_updated_at();

drop trigger if exists shopkeepers_set_updated_at on public.shopkeepers;
create trigger shopkeepers_set_updated_at before update on public.shopkeepers
for each row execute function public.handle_updated_at();

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
for each row execute function public.handle_updated_at();

drop trigger if exists invoices_set_updated_at on public.invoices;
create trigger invoices_set_updated_at before update on public.invoices
for each row execute function public.handle_updated_at();

alter table public.businesses enable row level security;
alter table public.shopkeepers enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.payments enable row level security;

drop policy if exists businesses_select on public.businesses;
create policy businesses_select on public.businesses for select using (user_id = auth.uid());
drop policy if exists businesses_insert on public.businesses;
create policy businesses_insert on public.businesses for insert with check (user_id = auth.uid());
drop policy if exists businesses_update on public.businesses;
create policy businesses_update on public.businesses for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists businesses_delete on public.businesses;
create policy businesses_delete on public.businesses for delete using (user_id = auth.uid());

drop policy if exists shopkeepers_select on public.shopkeepers;
create policy shopkeepers_select on public.shopkeepers for select using (user_id = auth.uid());
drop policy if exists shopkeepers_insert on public.shopkeepers;
create policy shopkeepers_insert on public.shopkeepers for insert with check (user_id = auth.uid());
drop policy if exists shopkeepers_update on public.shopkeepers;
create policy shopkeepers_update on public.shopkeepers for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists shopkeepers_delete on public.shopkeepers;
create policy shopkeepers_delete on public.shopkeepers for delete using (user_id = auth.uid());

drop policy if exists categories_select on public.categories;
create policy categories_select on public.categories for select using (user_id = auth.uid());
drop policy if exists categories_insert on public.categories;
create policy categories_insert on public.categories for insert with check (user_id = auth.uid());
drop policy if exists categories_update on public.categories;
create policy categories_update on public.categories for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists categories_delete on public.categories;
create policy categories_delete on public.categories for delete using (user_id = auth.uid());

drop policy if exists brands_select on public.brands;
create policy brands_select on public.brands for select using (user_id = auth.uid());
drop policy if exists brands_insert on public.brands;
create policy brands_insert on public.brands for insert with check (user_id = auth.uid());
drop policy if exists brands_update on public.brands;
create policy brands_update on public.brands for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists brands_delete on public.brands;
create policy brands_delete on public.brands for delete using (user_id = auth.uid());

drop policy if exists products_select on public.products;
create policy products_select on public.products for select using (user_id = auth.uid());
drop policy if exists products_insert on public.products;
create policy products_insert on public.products for insert with check (user_id = auth.uid());
drop policy if exists products_update on public.products;
create policy products_update on public.products for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists products_delete on public.products;
create policy products_delete on public.products for delete using (user_id = auth.uid());

drop policy if exists invoices_select on public.invoices;
create policy invoices_select on public.invoices for select using (user_id = auth.uid());
drop policy if exists invoices_insert on public.invoices;
create policy invoices_insert on public.invoices for insert with check (user_id = auth.uid());
drop policy if exists invoices_update on public.invoices;
create policy invoices_update on public.invoices for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists invoices_delete on public.invoices;
create policy invoices_delete on public.invoices for delete using (user_id = auth.uid());

drop policy if exists invoice_items_select on public.invoice_items;
create policy invoice_items_select on public.invoice_items
for select using (
  exists (
    select 1
    from public.invoices
    where invoices.id = invoice_items.invoice_id
      and invoices.user_id = auth.uid()
  )
);

drop policy if exists invoice_items_insert on public.invoice_items;
create policy invoice_items_insert on public.invoice_items
for insert with check (
  exists (
    select 1
    from public.invoices
    where invoices.id = invoice_items.invoice_id
      and invoices.user_id = auth.uid()
  )
);

drop policy if exists invoice_items_update on public.invoice_items;
create policy invoice_items_update on public.invoice_items
for update using (
  exists (
    select 1
    from public.invoices
    where invoices.id = invoice_items.invoice_id
      and invoices.user_id = auth.uid()
  )
) with check (
  exists (
    select 1
    from public.invoices
    where invoices.id = invoice_items.invoice_id
      and invoices.user_id = auth.uid()
  )
);

drop policy if exists invoice_items_delete on public.invoice_items;
create policy invoice_items_delete on public.invoice_items
for delete using (
  exists (
    select 1
    from public.invoices
    where invoices.id = invoice_items.invoice_id
      and invoices.user_id = auth.uid()
  )
);

drop policy if exists payments_select on public.payments;
create policy payments_select on public.payments for select using (user_id = auth.uid());
drop policy if exists payments_insert on public.payments;
create policy payments_insert on public.payments for insert with check (user_id = auth.uid());
drop policy if exists payments_update on public.payments;
create policy payments_update on public.payments for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists payments_delete on public.payments;
create policy payments_delete on public.payments for delete using (user_id = auth.uid());

create or replace function public.get_next_invoice_number(p_user_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prefix text;
  v_number integer;
  v_invoice_number text;
begin
  update public.businesses
  set next_invoice_number = next_invoice_number + 1
  where user_id = p_user_id
  returning invoice_prefix, next_invoice_number - 1
  into v_prefix, v_number;

  if v_prefix is null then
    insert into public.businesses (user_id, name)
    values (p_user_id, 'Farhaad Dairy Distribution')
    on conflict (user_id) do nothing;

    update public.businesses
    set next_invoice_number = next_invoice_number + 1
    where user_id = p_user_id
    returning invoice_prefix, next_invoice_number - 1
    into v_prefix, v_number;
  end if;

  v_invoice_number := v_prefix || '-' || lpad(v_number::text, 4, '0');
  return v_invoice_number;
end;
$$;

revoke all on function public.get_next_invoice_number(uuid) from public;
grant execute on function public.get_next_invoice_number(uuid) to authenticated;
