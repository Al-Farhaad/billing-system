do $$
declare
  v_seed_email text := 'farhaad@example.com';
  v_user_id uuid;
  v_business_id uuid;
  v_shopkeeper_ids uuid[];
  v_category_ids uuid[];
  v_brand_ids uuid[];
  v_product_ids uuid[];
begin
  select id
  into v_user_id
  from auth.users
  where email = v_seed_email
  limit 1;

  if v_user_id is null then
    select id
    into v_user_id
    from auth.users
    order by created_at desc
    limit 1;
  end if;

  if v_user_id is null then
    raise exception 'No auth user found. Create a Supabase Auth user first, then rerun supabase/seed.sql.';
  end if;

  insert into public.businesses (
    user_id, name, address, city, phone, email, tax_id, invoice_prefix, next_invoice_number, currency, tagline
  )
  values (
    v_user_id, 'Farhaad Dairy Distribution', '16 Milk Market Road', 'Kolkata', '+91 98765 43210', 'hello@farhaad.in', 'GST-29FARHAAD', 'INV', 31, 'INR', 'Fresh deliveries for every neighborhood store'
  )
  on conflict (user_id) do update set name = excluded.name
  returning id into v_business_id;

  insert into public.shopkeepers (user_id, name, shop_name, phone, address, area, credit_limit, is_active)
  select *
  from (
    values
      (v_user_id, 'Abdul', 'Abdul Dairy Point', '9876500001', '12 Park Street', 'Park Street', 25000::numeric, true),
      (v_user_id, 'Raju', 'Raju Provision Store', '9876500002', '78 Lake Road', 'Lake Market', 18000::numeric, true),
      (v_user_id, 'Salim', 'Salim Cold Corner', '9876500003', '45 MG Road', 'MG Road', 22000::numeric, true),
      (v_user_id, 'Meena', 'Meena Mart', '9876500004', '18 Salt Lake', 'Salt Lake', 15000::numeric, true),
      (v_user_id, 'Vijay', 'Vijay Traders', '9876500005', '90 Howrah Market', 'Howrah', 30000::numeric, true)
  ) as seed(user_id, name, shop_name, phone, address, area, credit_limit, is_active)
  where not exists (
    select 1
    from public.shopkeepers existing
    where existing.user_id = seed.user_id
      and existing.phone = seed.phone
  );

  select array(select id from public.shopkeepers where user_id = v_user_id order by name) into v_shopkeeper_ids;

  insert into public.categories (user_id, name)
  values
    (v_user_id, 'Milk'),
    (v_user_id, 'Yoghurt'),
    (v_user_id, 'Ghee')
  on conflict (user_id, name) do nothing;

  insert into public.brands (user_id, name)
  values
    (v_user_id, 'Amul'),
    (v_user_id, 'Mother Dairy'),
    (v_user_id, 'Local')
  on conflict (user_id, name) do nothing;

  select array(select id from public.categories where user_id = v_user_id order by name) into v_category_ids;
  select array(select id from public.brands where user_id = v_user_id order by name) into v_brand_ids;

  insert into public.products (user_id, name, brand_id, category_id, unit, price_per_unit, is_active)
  select *
  from (
    values
      (v_user_id, 'Milk 1L', v_brand_ids[1], v_category_ids[2], '1L', 64::numeric, true),
      (v_user_id, 'Milk 500ml', v_brand_ids[1], v_category_ids[2], '500ml', 34::numeric, true),
      (v_user_id, 'Milk 1L', v_brand_ids[2], v_category_ids[2], '1L', 62::numeric, true),
      (v_user_id, 'Yoghurt 400g', v_brand_ids[1], v_category_ids[3], '400g', 48::numeric, true),
      (v_user_id, 'Yoghurt 200g', v_brand_ids[2], v_category_ids[3], '200g', 28::numeric, true),
      (v_user_id, 'Ghee 1kg', v_brand_ids[3], v_category_ids[1], '1kg', 620::numeric, true),
      (v_user_id, 'Ghee 500g', v_brand_ids[1], v_category_ids[1], '500g', 330::numeric, true),
      (v_user_id, 'Milk 250ml', v_brand_ids[3], v_category_ids[2], '250ml', 18::numeric, true)
  ) as seed(user_id, name, brand_id, category_id, unit, price_per_unit, is_active)
  where not exists (
    select 1
    from public.products existing
    where existing.user_id = seed.user_id
      and existing.name = seed.name
      and existing.unit = seed.unit
      and existing.brand_id is not distinct from seed.brand_id
  );

  select array(select id from public.products where user_id = v_user_id order by created_at) into v_product_ids;

  insert into public.invoices (
    user_id, shopkeeper_id, invoice_number, invoice_date, due_date, subtotal, discount_type, discount_value, discount_amount, tax_rate, tax_amount, total_amount, amount_paid, amount_remaining, status, notes
  )
  values
    (v_user_id, v_shopkeeper_ids[1], 'INV-0015', current_date - 24, current_date - 10, 1800, 'flat', 0, 0, 0, 0, 1800, 1800, 0, 'paid', 'Morning route'),
    (v_user_id, v_shopkeeper_ids[2], 'INV-0016', current_date - 21, current_date - 7, 2200, 'flat', 100, 100, 0, 0, 2100, 1000, 1100, 'partial', null),
    (v_user_id, v_shopkeeper_ids[3], 'INV-0017', current_date - 20, current_date - 6, 1450, 'percent', 5, 72.5, 0, 0, 1377.5, 0, 1377.5, 'overdue', null),
    (v_user_id, v_shopkeeper_ids[4], 'INV-0018', current_date - 18, current_date - 4, 980, 'flat', 0, 0, 0, 0, 980, 980, 0, 'paid', null),
    (v_user_id, v_shopkeeper_ids[5], 'INV-0019', current_date - 16, current_date - 2, 2650, 'flat', 150, 150, 0, 0, 2500, 0, 2500, 'sent', null),
    (v_user_id, v_shopkeeper_ids[1], 'INV-0020', current_date - 14, current_date + 1, 1200, 'flat', 0, 0, 0, 0, 1200, 300, 900, 'partial', null),
    (v_user_id, v_shopkeeper_ids[2], 'INV-0021', current_date - 12, current_date + 2, 3100, 'flat', 200, 200, 0, 0, 2900, 2900, 0, 'paid', null),
    (v_user_id, v_shopkeeper_ids[3], 'INV-0022', current_date - 10, current_date + 4, 1780, 'flat', 0, 0, 0, 0, 1780, 500, 1280, 'partial', null),
    (v_user_id, v_shopkeeper_ids[4], 'INV-0023', current_date - 9, current_date + 5, 860, 'flat', 0, 0, 0, 0, 860, 0, 860, 'sent', null),
    (v_user_id, v_shopkeeper_ids[5], 'INV-0024', current_date - 7, current_date + 7, 4550, 'percent', 2, 91, 0, 0, 4459, 2000, 2459, 'partial', null),
    (v_user_id, v_shopkeeper_ids[1], 'INV-0025', current_date - 6, current_date + 8, 1250, 'flat', 0, 0, 0, 0, 1250, 1250, 0, 'paid', null),
    (v_user_id, v_shopkeeper_ids[2], 'INV-0026', current_date - 5, current_date + 9, 1720, 'flat', 0, 0, 0, 0, 1720, 0, 1720, 'draft', null),
    (v_user_id, v_shopkeeper_ids[3], 'INV-0027', current_date - 3, current_date + 10, 2980, 'flat', 80, 80, 0, 0, 2900, 0, 2900, 'sent', null),
    (v_user_id, v_shopkeeper_ids[4], 'INV-0028', current_date - 2, current_date + 12, 1540, 'flat', 0, 0, 0, 0, 1540, 500, 1040, 'partial', null),
    (v_user_id, v_shopkeeper_ids[5], 'INV-0029', current_date - 1, current_date + 14, 2120, 'flat', 0, 0, 0, 0, 2120, 0, 2120, 'sent', null)
  on conflict (invoice_number) do nothing;

  insert into public.invoice_items (invoice_id, product_id, product_name, product_unit, quantity, unit_price, total_price)
  with numbered_invoices as (
    select
      invoices.id,
      row_number() over (order by invoices.invoice_number) as row_num
    from public.invoices
    where invoices.user_id = v_user_id
  )
  select
    numbered_invoices.id,
    products.id,
    products.name,
    products.unit,
    10 + ((numbered_invoices.row_num - 1) % 4),
    products.price_per_unit,
    (10 + ((numbered_invoices.row_num - 1) % 4)) * products.price_per_unit
  from numbered_invoices
  join public.products products
    on products.id = v_product_ids[((numbered_invoices.row_num - 1) % array_length(v_product_ids, 1)) + 1]
  where not exists (
    select 1
    from public.invoice_items existing
    where existing.invoice_id = numbered_invoices.id
  );

  insert into public.payments (user_id, invoice_id, shopkeeper_id, amount, payment_date, method, reference_number, notes)
  select
    v_user_id,
    invoices.id,
    invoices.shopkeeper_id,
    greatest(200, least(invoices.amount_paid, invoices.total_amount)),
    invoices.invoice_date + 2,
    case (row_number() over(order by invoices.invoice_number) % 4)
      when 0 then 'cash'
      when 1 then 'bank_transfer'
      when 2 then 'upi'
      else 'cheque'
    end,
    'PAY-' || lpad((row_number() over(order by invoices.invoice_number))::text, 4, '0'),
    'Seed payment'
  from public.invoices
  where invoices.user_id = v_user_id
    and invoices.amount_paid > 0
    and not exists (
      select 1
      from public.payments existing
      where existing.invoice_id = invoices.id
    )
  limit 10
  on conflict do nothing;
end $$;
