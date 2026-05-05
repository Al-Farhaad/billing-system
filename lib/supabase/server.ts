import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";

import type { Database, TableRow } from "@/types/database.types";

function createCookieAdapter(cookieStore: Awaited<ReturnType<typeof cookies>>) {
  return {
    getAll() {
      return cookieStore.getAll();
    },
    setAll(cookiesToSet: { name: string; value: string; options: Record<string, unknown> }[]) {
      try {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookieStore.set(name, value, options);
        });
      } catch {
        // Server Components may not be able to set cookies during render.
      }
    },
  };
}

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: createCookieAdapter(cookieStore) },
  );
}

export async function requireUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  return { supabase, user };
}

export async function ensureBusinessProfile(
  userId: string,
  supabase?: Awaited<ReturnType<typeof createSupabaseServerClient>>,
) {
  const client = supabase ?? await createSupabaseServerClient();

  const { data } = await client
    .from("businesses")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();

  if (!data) {
    await client.from("businesses").insert({
      user_id: userId,
      name: "Farhaad Dairy Distribution",
      invoice_prefix: "INV",
      next_invoice_number: 1,
      currency: "INR",
    });
  }
}

export async function ensureUserInitialized(
  userId: string,
  supabase?: Awaited<ReturnType<typeof createSupabaseServerClient>>,
) {
  const client = supabase ?? await createSupabaseServerClient();

  await ensureBusinessProfile(userId, client);
  await ensureDemoCatalog(userId, client);
}

async function ensureDemoCatalog(
  userId: string,
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
) {
  const { data } = await supabase
    .from("businesses")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();

  if (!data) {
    return;
  }
  const [productsResult, categoriesResult, brandsResult, shopkeepersResult, invoicesResult] = await Promise.all([
    supabase.from("products").select("id").eq("user_id", userId).limit(1),
    supabase.from("categories").select("id, name").eq("user_id", userId),
    supabase.from("brands").select("id, name").eq("user_id", userId),
    supabase.from("shopkeepers").select("id").eq("user_id", userId).limit(1),
    supabase.from("invoices").select("id").eq("user_id", userId).limit(1),
  ]);

  if ((categoriesResult.data?.length ?? 0) === 0) {
    await supabase.from("categories").insert([
      { user_id: userId, name: "Milk" },
      { user_id: userId, name: "Yoghurt" },
      { user_id: userId, name: "Ghee" },
    ]);
  }

  if ((brandsResult.data?.length ?? 0) === 0) {
    await supabase.from("brands").insert([
      { user_id: userId, name: "Amul" },
      { user_id: userId, name: "Mother Dairy" },
      { user_id: userId, name: "Local" },
    ]);
  }

  if ((shopkeepersResult.data?.length ?? 0) === 0) {
    await supabase.from("shopkeepers").insert([
      { user_id: userId, name: "Abdul", shop_name: "Abdul Dairy Point", phone: "9876500001", address: "12 Park Street", area: "Park Street", credit_limit: "25000.00", is_active: true },
      { user_id: userId, name: "Raju", shop_name: "Raju Provision Store", phone: "9876500002", address: "78 Lake Road", area: "Lake Market", credit_limit: "18000.00", is_active: true },
      { user_id: userId, name: "Salim", shop_name: "Salim Cold Corner", phone: "9876500003", address: "45 MG Road", area: "MG Road", credit_limit: "22000.00", is_active: true },
    ]);
  }

  const [freshCategoriesResult, freshBrandsResult, freshShopkeepersResult] = await Promise.all([
    supabase.from("categories").select("id, name").eq("user_id", userId),
    supabase.from("brands").select("id, name").eq("user_id", userId),
    supabase.from("shopkeepers").select("id, name").eq("user_id", userId).order("name"),
  ]);

  const categoryMap = new Map((freshCategoriesResult.data ?? []).map((item) => [item.name, item.id]));
  const brandMap = new Map((freshBrandsResult.data ?? []).map((item) => [item.name, item.id]));

  if ((productsResult.data?.length ?? 0) === 0) {
    await supabase.from("products").insert([
      { user_id: userId, name: "Milk 1L", brand_id: brandMap.get("Amul") ?? null, category_id: categoryMap.get("Milk") ?? null, unit: "1L", price_per_unit: "64.00", is_active: true },
      { user_id: userId, name: "Milk 500ml", brand_id: brandMap.get("Amul") ?? null, category_id: categoryMap.get("Milk") ?? null, unit: "500ml", price_per_unit: "34.00", is_active: true },
      { user_id: userId, name: "Milk 1L", brand_id: brandMap.get("Mother Dairy") ?? null, category_id: categoryMap.get("Milk") ?? null, unit: "1L", price_per_unit: "62.00", is_active: true },
      { user_id: userId, name: "Yoghurt 400g", brand_id: brandMap.get("Amul") ?? null, category_id: categoryMap.get("Yoghurt") ?? null, unit: "400g", price_per_unit: "48.00", is_active: true },
      { user_id: userId, name: "Yoghurt 200g", brand_id: brandMap.get("Mother Dairy") ?? null, category_id: categoryMap.get("Yoghurt") ?? null, unit: "200g", price_per_unit: "28.00", is_active: true },
      { user_id: userId, name: "Ghee 1kg", brand_id: brandMap.get("Local") ?? null, category_id: categoryMap.get("Ghee") ?? null, unit: "1kg", price_per_unit: "620.00", is_active: true },
      { user_id: userId, name: "Ghee 500g", brand_id: brandMap.get("Amul") ?? null, category_id: categoryMap.get("Ghee") ?? null, unit: "500g", price_per_unit: "330.00", is_active: true },
      { user_id: userId, name: "Milk 250ml", brand_id: brandMap.get("Local") ?? null, category_id: categoryMap.get("Milk") ?? null, unit: "250ml", price_per_unit: "18.00", is_active: true },
    ]);
  }

  if ((invoicesResult.data?.length ?? 0) > 0) {
    return;
  }

  const { data: freshProducts } = await supabase
    .from("products")
    .select("id, name, unit, price_per_unit")
    .eq("user_id", userId)
    .order("created_at");

  const demoShopkeepers = freshShopkeepersResult.data ?? [];
  const demoProducts = freshProducts ?? [];

  if (demoShopkeepers.length < 3 || demoProducts.length < 3) {
    return;
  }

  const invoiceDrafts = [
    {
      shopkeeper_id: demoShopkeepers[0].id,
      invoice_number: "INV-0001",
      invoice_date: "2026-05-01",
      due_date: "2026-05-08",
      status: "paid" as const,
      product: demoProducts[0],
      quantity: 20,
      amount_paid: Number(demoProducts[0].price_per_unit) * 20,
    },
    {
      shopkeeper_id: demoShopkeepers[1].id,
      invoice_number: "INV-0002",
      invoice_date: "2026-05-02",
      due_date: "2026-05-09",
      status: "partial" as const,
      product: demoProducts[1],
      quantity: 30,
      amount_paid: 500,
    },
    {
      shopkeeper_id: demoShopkeepers[2].id,
      invoice_number: "INV-0003",
      invoice_date: "2026-05-03",
      due_date: "2026-05-10",
      status: "sent" as const,
      product: demoProducts[2],
      quantity: 18,
      amount_paid: 0,
    },
  ];

  const invoiceRows = invoiceDrafts.map((draft) => {
    const subtotal = Number(draft.product.price_per_unit) * draft.quantity;
    const amountPaid = Math.min(draft.amount_paid, subtotal);
    const amountRemaining = Math.max(subtotal - amountPaid, 0);

    return {
      user_id: userId,
      shopkeeper_id: draft.shopkeeper_id,
      invoice_number: draft.invoice_number,
      invoice_date: draft.invoice_date,
      due_date: draft.due_date,
      subtotal: subtotal.toFixed(2),
      discount_type: "flat" as const,
      discount_value: "0.00",
      discount_amount: "0.00",
      tax_rate: "0.00",
      tax_amount: "0.00",
      total_amount: subtotal.toFixed(2),
      amount_paid: amountPaid.toFixed(2),
      amount_remaining: amountRemaining.toFixed(2),
      status: draft.status,
      notes: "Demo invoice",
    };
  });

  const { data: insertedInvoices } = await supabase
    .from("invoices")
    .insert(invoiceRows)
    .select("id, invoice_number, shopkeeper_id, invoice_date, amount_paid");

  if (!insertedInvoices || insertedInvoices.length === 0) {
    return;
  }

  const invoiceMap = new Map(insertedInvoices.map((invoice) => [invoice.invoice_number, invoice]));

  await supabase.from("invoice_items").insert(
    invoiceDrafts.flatMap((draft) => {
      const invoice = invoiceMap.get(draft.invoice_number);
      if (!invoice) {
        return [];
      }

      const unitPrice = Number(draft.product.price_per_unit);
      return [{
        invoice_id: invoice.id,
        product_id: draft.product.id,
        product_name: draft.product.name,
        product_unit: draft.product.unit,
        quantity: draft.quantity.toFixed(2),
        unit_price: unitPrice.toFixed(2),
        total_price: (unitPrice * draft.quantity).toFixed(2),
      }];
    }),
  );

  await supabase.from("payments").insert(
    insertedInvoices.flatMap((invoice) => {
      if (Number(invoice.amount_paid) <= 0) {
        return [];
      }

      return [{
        user_id: userId,
        invoice_id: invoice.id,
        shopkeeper_id: invoice.shopkeeper_id,
        amount: invoice.amount_paid,
        payment_date: invoice.invoice_date,
        method: "cash" as const,
        reference_number: `PAY-${invoice.invoice_number.slice(-4)}`,
        notes: "Demo payment",
      }];
    }),
  );

  await supabase
    .from("businesses")
    .update({ next_invoice_number: 4 })
    .eq("user_id", userId);
}

export type Business = TableRow<"businesses">;
