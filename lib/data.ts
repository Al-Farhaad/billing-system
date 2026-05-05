import "server-only";

import { addDays, format, startOfMonth, subDays } from "date-fns";
import { cache } from "react";
import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CategoryReportRow, ProductReportRow, SalesTrendPoint, ShopkeeperReportRow, StatusBreakdownPoint } from "@/types/report.types";
import type { InvoiceStatus } from "@/types/invoice.types";
import type { PaymentInput } from "@/lib/validations/payment.schema";

export interface SessionUser {
  id: string;
  email?: string;
}

export const verifySession = cache(async () => {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  return { supabase, user: { id: user.id, email: user.email } satisfies SessionUser };
});

function toNumber(value: string | number | null | undefined) {
  if (value == null) {
    return 0;
  }

  return typeof value === "number" ? value : Number(value);
}

export const getBusinessProfile = cache(async () => {
  const { supabase, user } = await verifySession();
  const { data } = await supabase
    .from("businesses")
    .select("id, name, logo_url, address, city, phone, email, tax_id, invoice_prefix, next_invoice_number, currency, tagline")
    .eq("user_id", user.id)
    .single();

  return data;
});

export async function getDashboardData() {
  const { supabase, user } = await verifySession();
  const monthStart = format(startOfMonth(new Date()), "yyyy-MM-dd");
  const thirtyDaysAgo = format(subDays(new Date(), 29), "yyyy-MM-dd");

  const [business, invoicesResult, shopkeepersResult] = await Promise.all([
    getBusinessProfile(),
    supabase
      .from("invoices")
      .select("id, invoice_number, invoice_date, total_amount, amount_remaining, amount_paid, status, shopkeeper_id, due_date")
      .eq("user_id", user.id)
      .gte("invoice_date", thirtyDaysAgo)
      .order("invoice_date", { ascending: false }),
    supabase
      .from("shopkeepers")
      .select("id, name, is_active")
      .eq("user_id", user.id),
  ]);

  const shopkeeperNameMap = new Map((shopkeepersResult.data ?? []).map((item) => [item.id, item.name]));
  const invoices = (invoicesResult.data ?? []).map((invoice) => ({
    ...invoice,
    shopkeepers: { name: shopkeeperNameMap.get(invoice.shopkeeper_id) ?? "Unknown" },
  }));
  const monthInvoices = invoices.filter((invoice) => invoice.invoice_date >= monthStart);
  const revenueThisMonth = monthInvoices
    .filter((invoice) => invoice.status === "paid" || invoice.status === "partial")
    .reduce((sum, invoice) => sum + toNumber(invoice.total_amount), 0);
  const outstandingDues = invoices.reduce((sum, invoice) => sum + toNumber(invoice.amount_remaining), 0);
  const activeShopkeepers = (shopkeepersResult.data ?? []).filter((item) => item.is_active).length;
  const overdueCount = invoices.filter(
    (invoice) =>
      toNumber(invoice.amount_remaining) > 0 &&
      invoice.due_date &&
      new Date(invoice.due_date).getTime() < new Date().setHours(0, 0, 0, 0),
  ).length;

  const salesMap = new Map<string, SalesTrendPoint>();
  for (let index = 0; index < 30; index += 1) {
    const date = subDays(new Date(), 29 - index);
    const label = format(date, "dd MMM");
    salesMap.set(label, { label, revenue: 0, invoices: 0 });
  }

  invoices.forEach((invoice) => {
    const label = format(new Date(invoice.invoice_date), "dd MMM");
    const row = salesMap.get(label);
    if (row) {
      row.revenue += toNumber(invoice.total_amount);
      row.invoices += 1;
    }
  });

  const statusCounts = ["paid", "partial", "overdue", "draft", "sent"].map((status) => ({
    status,
    value: invoices.filter((invoice) => invoice.status === status).length,
  })) satisfies StatusBreakdownPoint[];

  const totalsByShopkeeper = new Map<string, { name: string; total: number }>();
  monthInvoices.forEach((invoice) => {
    const key = invoice.shopkeeper_id;
    const current = totalsByShopkeeper.get(key) ?? {
      name: invoice.shopkeepers?.name ?? "Unknown",
      total: 0,
    };
    current.total += toNumber(invoice.total_amount);
    totalsByShopkeeper.set(key, current);
  });

  const topShopkeepers = Array.from(totalsByShopkeeper.entries())
    .map(([id, value]) => ({ id, ...value }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  return {
    business,
    stats: {
      revenueThisMonth,
      outstandingDues,
      invoicesThisMonth: monthInvoices.length,
      activeShopkeepers,
      overdueCount,
    },
    salesTrend: Array.from(salesMap.values()),
    statusCounts,
    recentInvoices: invoices.slice(0, 10),
    topShopkeepers,
  };
}

interface SearchParamsLike {
  [key: string]: string | string[] | undefined;
}

function getSingleSearchParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function getShopkeepersPageData(searchParams: SearchParamsLike) {
  const { supabase, user } = await verifySession();
  const page = Number(getSingleSearchParam(searchParams.page) ?? "1");
  const queryText = getSingleSearchParam(searchParams.q) ?? "";
  const area = getSingleSearchParam(searchParams.area);
  const status = getSingleSearchParam(searchParams.status);
  const pageSize = 20;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("shopkeepers")
    .select("id, name, shop_name, phone, address, area, credit_limit, is_active, created_at, updated_at", {
      count: "exact",
    })
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (queryText) {
    query = query.or(`name.ilike.%${queryText}%,shop_name.ilike.%${queryText}%`);
  }

  if (area) {
    query = query.ilike("area", `%${area}%`);
  }

  if (status === "active") {
    query = query.eq("is_active", true);
  }

  if (status === "inactive") {
    query = query.eq("is_active", false);
  }

  const [shopkeepersResult, invoicesResult] = await Promise.all([
    query,
    supabase
      .from("invoices")
      .select("shopkeeper_id, total_amount, amount_paid, amount_remaining")
      .eq("user_id", user.id),
  ]);

  const invoices = invoicesResult.data ?? [];
  const rollups = new Map<string, { total: number; paid: number; due: number; count: number }>();
  invoices.forEach((invoice) => {
    const current = rollups.get(invoice.shopkeeper_id) ?? { total: 0, paid: 0, due: 0, count: 0 };
    current.total += toNumber(invoice.total_amount);
    current.paid += toNumber(invoice.amount_paid);
    current.due += toNumber(invoice.amount_remaining);
    current.count += 1;
    rollups.set(invoice.shopkeeper_id, current);
  });

  return {
    rows: (shopkeepersResult.data ?? []).map((shopkeeper) => ({
      ...shopkeeper,
      total_purchased: rollups.get(shopkeeper.id)?.total ?? 0,
      amount_paid: rollups.get(shopkeeper.id)?.paid ?? 0,
      amount_due: rollups.get(shopkeeper.id)?.due ?? 0,
      total_invoices: rollups.get(shopkeeper.id)?.count ?? 0,
    })),
    totalCount: shopkeepersResult.count ?? 0,
    page,
    pageSize,
  };
}

export async function getShopkeeperDetail(id: string) {
  const { supabase, user } = await verifySession();
  const [shopkeeperResult, invoicesResult, paymentsResult] = await Promise.all([
    supabase
      .from("shopkeepers")
      .select("id, name, shop_name, phone, address, area, credit_limit, is_active, created_at, updated_at")
      .eq("user_id", user.id)
      .eq("id", id)
      .single(),
    supabase
      .from("invoices")
      .select("id, invoice_number, invoice_date, total_amount, amount_paid, amount_remaining, status, due_date")
      .eq("user_id", user.id)
      .eq("shopkeeper_id", id)
      .order("invoice_date", { ascending: false }),
    supabase
      .from("payments")
      .select("id, payment_date, amount, method, reference_number, notes, invoice_id")
      .eq("user_id", user.id)
      .eq("shopkeeper_id", id)
      .order("payment_date", { ascending: false }),
  ]);

  if (!shopkeeperResult.data) {
    return null;
  }

  const invoices = invoicesResult.data ?? [];
  return {
    shopkeeper: shopkeeperResult.data,
    summary: {
      totalInvoices: invoices.length,
      totalAmount: invoices.reduce((sum, invoice) => sum + toNumber(invoice.total_amount), 0),
      amountPaid: invoices.reduce((sum, invoice) => sum + toNumber(invoice.amount_paid), 0),
      amountDue: invoices.reduce((sum, invoice) => sum + toNumber(invoice.amount_remaining), 0),
    },
    invoices,
    payments: paymentsResult.data ?? [],
  };
}

export async function getProductsPageData(searchParams: SearchParamsLike) {
  const { supabase, user } = await verifySession();
  const page = Number(getSingleSearchParam(searchParams.page) ?? "1");
  const queryText = getSingleSearchParam(searchParams.q) ?? "";
  const category = getSingleSearchParam(searchParams.category);
  const brand = getSingleSearchParam(searchParams.brand);
  const status = getSingleSearchParam(searchParams.status);
  const pageSize = 20;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("products")
    .select("id, name, unit, price_per_unit, is_active, created_at, updated_at, brand_id, category_id", { count: "exact" })
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (queryText) {
    query = query.ilike("name", `%${queryText}%`);
  }
  if (category) {
    query = query.eq("category_id", category);
  }
  if (brand) {
    query = query.eq("brand_id", brand);
  }
  if (status === "active") {
    query = query.eq("is_active", true);
  }
  if (status === "inactive") {
    query = query.eq("is_active", false);
  }

  const [productsResult, brandsResult, categoriesResult] = await Promise.all([
    query,
    supabase.from("brands").select("id, name").eq("user_id", user.id).order("name"),
    supabase.from("categories").select("id, name").eq("user_id", user.id).order("name"),
  ]);

  const brandsMap = new Map((brandsResult.data ?? []).map((item) => [item.id, item.name]));
  const categoriesMap = new Map((categoriesResult.data ?? []).map((item) => [item.id, item.name]));

  return {
    rows: (productsResult.data ?? []).map((product) => ({
      ...product,
      brand_name: product.brand_id ? brandsMap.get(product.brand_id) ?? "—" : "—",
      category_name: product.category_id ? categoriesMap.get(product.category_id) ?? "—" : "—",
    })),
    totalCount: productsResult.count ?? 0,
    brands: brandsResult.data ?? [],
    categories: categoriesResult.data ?? [],
  };
}

export async function getInvoiceFormData(id?: string) {
  const { supabase, user } = await verifySession();
  const [shopkeepersResult, productsResult, business, invoiceResult] = await Promise.all([
    supabase
      .from("shopkeepers")
      .select("id, name, shop_name, phone, area, credit_limit, is_active")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .order("name"),
    supabase
      .from("products")
      .select("id, name, unit, price_per_unit, brand_id, category_id, is_active")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .order("name"),
    getBusinessProfile(),
    id
      ? supabase
          .from("invoices")
          .select("id, shopkeeper_id, invoice_number, invoice_date, due_date, discount_type, discount_value, tax_rate, amount_paid, status, notes")
          .eq("user_id", user.id)
          .eq("id", id)
          .single()
      : Promise.resolve({ data: null, error: null }),
  ]);

  const itemsResult = id
    ? await supabase
        .from("invoice_items")
        .select("id, invoice_id, product_id, product_name, product_unit, quantity, unit_price, total_price")
        .eq("invoice_id", id)
    : { data: [], error: null };

  const nextInvoiceNumber = `${business?.invoice_prefix ?? "INV"}-${String(business?.next_invoice_number ?? 1).padStart(4, "0")}`;

  return {
    business,
    shopkeepers: shopkeepersResult.data ?? [],
    products: productsResult.data ?? [],
    invoice: invoiceResult.data,
    items: itemsResult.data ?? [],
    nextInvoiceNumber,
  };
}

export async function getInvoicesPageData(searchParams: SearchParamsLike) {
  const { supabase, user } = await verifySession();
  const queryText = getSingleSearchParam(searchParams.q) ?? "";
  const status = getSingleSearchParam(searchParams.status);
  const shopkeeperId = getSingleSearchParam(searchParams.shopkeeper_id);
  const startDate = getSingleSearchParam(searchParams.start_date);
  const endDate = getSingleSearchParam(searchParams.end_date);
  const page = Number(getSingleSearchParam(searchParams.page) ?? "1");
  const pageSize = 20;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  let matchingShopkeeperIds: string[] = [];

  if (queryText) {
    const { data: matchingShopkeepers } = await supabase
      .from("shopkeepers")
      .select("id")
      .eq("user_id", user.id)
      .or(`name.ilike.%${queryText}%,shop_name.ilike.%${queryText}%`);

    matchingShopkeeperIds = (matchingShopkeepers ?? []).map((item) => item.id);
  }

  let query = supabase
    .from("invoices")
    .select("id, invoice_number, invoice_date, due_date, total_amount, amount_paid, amount_remaining, status, shopkeeper_id", {
      count: "exact",
    })
    .eq("user_id", user.id)
    .order("invoice_date", { ascending: false })
    .range(from, to);

  if (status) {
    query = query.eq("status", status as InvoiceStatus);
  }
  if (shopkeeperId) {
    query = query.eq("shopkeeper_id", shopkeeperId);
  }
  if (startDate) {
    query = query.gte("invoice_date", startDate);
  }
  if (endDate) {
    query = query.lte("invoice_date", endDate);
  }
  if (queryText) {
    const shopkeeperFilter = matchingShopkeeperIds.length > 0 ? `,shopkeeper_id.in.(${matchingShopkeeperIds.join(",")})` : "";
    query = query.or(`invoice_number.ilike.%${queryText}%${shopkeeperFilter}`);
  }

  const [invoicesResult, shopkeepersResult] = await Promise.all([
    query,
    supabase.from("shopkeepers").select("id, name").eq("user_id", user.id).order("name"),
  ]);

  const shopkeepersMap = new Map((shopkeepersResult.data ?? []).map((item) => [item.id, item.name]));
  const rows = (invoicesResult.data ?? []).map((invoice) => ({
    ...invoice,
    shopkeeper_name: shopkeepersMap.get(invoice.shopkeeper_id) ?? "Unknown",
  }));

  return {
    rows,
    totalCount: invoicesResult.count ?? 0,
    shopkeepers: shopkeepersResult.data ?? [],
  };
}

export async function getInvoiceDetail(id: string) {
  const { supabase, user } = await verifySession();
  const [invoiceResult, business, itemsResult, paymentsResult, shopkeepersResult] = await Promise.all([
    supabase
      .from("invoices")
      .select("id, invoice_number, invoice_date, due_date, subtotal, discount_type, discount_value, discount_amount, tax_rate, tax_amount, total_amount, amount_paid, amount_remaining, status, notes, shopkeeper_id")
      .eq("user_id", user.id)
      .eq("id", id)
      .single(),
    getBusinessProfile(),
    supabase
      .from("invoice_items")
      .select("id, product_name, product_unit, quantity, unit_price, total_price")
      .eq("invoice_id", id)
      .order("created_at"),
    supabase
      .from("payments")
      .select("id, payment_date, amount, method, reference_number, notes")
      .eq("user_id", user.id)
      .eq("invoice_id", id)
      .order("payment_date", { ascending: false }),
    supabase
      .from("shopkeepers")
      .select("id, name, shop_name, phone, address, area")
      .eq("user_id", user.id),
  ]);

  if (!invoiceResult.data) {
    return null;
  }

  const shopkeeper = (shopkeepersResult.data ?? []).find((item) => item.id === invoiceResult.data?.shopkeeper_id) ?? null;

  return {
    business,
    invoice: invoiceResult.data,
    items: itemsResult.data ?? [],
    payments: paymentsResult.data ?? [],
    shopkeeper,
  };
}

export async function getPaymentsPageData(searchParams: SearchParamsLike) {
  const { supabase, user } = await verifySession();
  const method = getSingleSearchParam(searchParams.method);
  const shopkeeperId = getSingleSearchParam(searchParams.shopkeeper_id);
  const startDate = getSingleSearchParam(searchParams.start_date);
  const endDate = getSingleSearchParam(searchParams.end_date);

  let query = supabase
    .from("payments")
    .select("id, invoice_id, shopkeeper_id, amount, payment_date, method, reference_number, notes, created_at")
    .eq("user_id", user.id)
    .order("payment_date", { ascending: false });

  if (method) {
    query = query.eq("method", method as PaymentInput["method"]);
  }
  if (shopkeeperId) {
    query = query.eq("shopkeeper_id", shopkeeperId);
  }
  if (startDate) {
    query = query.gte("payment_date", startDate);
  }
  if (endDate) {
    query = query.lte("payment_date", endDate);
  }

  const [paymentsResult, invoicesResult, shopkeepersResult] = await Promise.all([
    query,
    supabase.from("invoices").select("id, invoice_number").eq("user_id", user.id),
    supabase.from("shopkeepers").select("id, name").eq("user_id", user.id),
  ]);

  const invoiceMap = new Map((invoicesResult.data ?? []).map((item) => [item.id, item.invoice_number]));
  const shopkeeperMap = new Map((shopkeepersResult.data ?? []).map((item) => [item.id, item.name]));
  const rows = (paymentsResult.data ?? []).map((payment) => ({
    ...payment,
    invoice_number: invoiceMap.get(payment.invoice_id) ?? "—",
    shopkeeper_name: shopkeeperMap.get(payment.shopkeeper_id) ?? "Unknown",
  }));

  const today = format(new Date(), "yyyy-MM-dd");
  const weekAgo = format(subDays(new Date(), 6), "yyyy-MM-dd");
  const monthStart = format(startOfMonth(new Date()), "yyyy-MM-dd");

  return {
    rows,
    shopkeepers: shopkeepersResult.data ?? [],
    summary: {
      today: rows.filter((row) => row.payment_date === today).reduce((sum, row) => sum + toNumber(row.amount), 0),
      week: rows.filter((row) => row.payment_date >= weekAgo).reduce((sum, row) => sum + toNumber(row.amount), 0),
      month: rows.filter((row) => row.payment_date >= monthStart).reduce((sum, row) => sum + toNumber(row.amount), 0),
    },
  };
}

export async function getReportsData() {
  const { supabase, user } = await verifySession();
  const [invoicesResult, itemsResult, shopkeepersResult, productsResult, categoriesResult, brandsResult] = await Promise.all([
    supabase
      .from("invoices")
      .select("id, shopkeeper_id, invoice_date, due_date, total_amount, amount_paid, amount_remaining, status")
      .eq("user_id", user.id),
    supabase.from("invoice_items").select("invoice_id, product_id, product_name, quantity, total_price"),
    supabase.from("shopkeepers").select("id, name").eq("user_id", user.id),
    supabase.from("products").select("id, name, category_id, brand_id").eq("user_id", user.id),
    supabase.from("categories").select("id, name").eq("user_id", user.id),
    supabase.from("brands").select("id, name").eq("user_id", user.id),
  ]);

  const invoices = invoicesResult.data ?? [];
  const items = itemsResult.data ?? [];
  const shopkeeperMap = new Map((shopkeepersResult.data ?? []).map((item) => [item.id, item.name]));
  const productsMap = new Map((productsResult.data ?? []).map((item) => [item.id, item]));
  const categoriesMap = new Map((categoriesResult.data ?? []).map((item) => [item.id, item.name]));
  const brandsMap = new Map((brandsResult.data ?? []).map((item) => [item.id, item.name]));

  const salesTrendMap = new Map<string, SalesTrendPoint>();
  for (let index = 0; index < 30; index += 1) {
    const date = subDays(new Date(), 29 - index);
    const key = format(date, "dd MMM");
    salesTrendMap.set(key, { label: key, revenue: 0, invoices: 0 });
  }

  invoices.forEach((invoice) => {
    const key = format(new Date(invoice.invoice_date), "dd MMM");
    const entry = salesTrendMap.get(key);
    if (entry) {
      entry.revenue += toNumber(invoice.total_amount);
      entry.invoices += 1;
    }
  });

  const shopkeeperRowsMap = new Map<string, ShopkeeperReportRow>();
  invoices.forEach((invoice) => {
    const current = shopkeeperRowsMap.get(invoice.shopkeeper_id) ?? {
      shopkeeper_name: shopkeeperMap.get(invoice.shopkeeper_id) ?? "Unknown",
      invoices_count: 0,
      total_billed: 0,
      total_collected: 0,
      outstanding: 0,
    };
    current.invoices_count += 1;
    current.total_billed += toNumber(invoice.total_amount);
    current.total_collected += toNumber(invoice.amount_paid);
    current.outstanding += toNumber(invoice.amount_remaining);
    shopkeeperRowsMap.set(invoice.shopkeeper_id, current);
  });

  const productRowsMap = new Map<string, ProductReportRow>();
  items.forEach((item) => {
    const product = item.product_id ? productsMap.get(item.product_id) : undefined;
    const key = item.product_id ?? item.product_name;
    const current = productRowsMap.get(key) ?? {
      product_name: item.product_name,
      category_name: product?.category_id ? categoriesMap.get(product.category_id) ?? "Uncategorized" : "Uncategorized",
      brand_name: product?.brand_id ? brandsMap.get(product.brand_id) ?? "Unbranded" : "Unbranded",
      quantity_sold: 0,
      revenue: 0,
    };
    current.quantity_sold += toNumber(item.quantity);
    current.revenue += toNumber(item.total_price);
    productRowsMap.set(key, current);
  });

  const categoryRowsMap = new Map<string, CategoryReportRow>();
  productRowsMap.forEach((row) => {
    const current = categoryRowsMap.get(row.category_name) ?? {
      category_name: row.category_name,
      total_quantity: 0,
      total_revenue: 0,
    };
    current.total_quantity += row.quantity_sold;
    current.total_revenue += row.revenue;
    categoryRowsMap.set(row.category_name, current);
  });

  const duesRows = Array.from(shopkeeperRowsMap.values())
    .map((row) => {
      const relatedInvoices = invoices.filter((invoice) => shopkeeperMap.get(invoice.shopkeeper_id) === row.shopkeeper_name && toNumber(invoice.amount_remaining) > 0);
      const oldestDueDate = relatedInvoices
        .map((invoice) => invoice.due_date)
        .filter((value): value is string => Boolean(value))
        .sort()[0] ?? null;

      return {
        shopkeeper_name: row.shopkeeper_name,
        total_invoices: row.invoices_count,
        total_due: row.outstanding,
        oldest_due_date: oldestDueDate,
        status: oldestDueDate && new Date(oldestDueDate) < addDays(new Date(), 0) ? "overdue" : "open",
      };
    })
    .filter((row) => row.total_due > 0);

  return {
    salesTrend: Array.from(salesTrendMap.values()),
    shopkeeperRows: Array.from(shopkeeperRowsMap.values()),
    productRows: Array.from(productRowsMap.values()).sort((a, b) => b.revenue - a.revenue),
    categoryRows: Array.from(categoryRowsMap.values()).sort((a, b) => b.total_revenue - a.total_revenue),
    duesRows,
  };
}

export async function getSettingsData() {
  const { supabase, user } = await verifySession();
  const [business, categoriesResult, brandsResult] = await Promise.all([
    getBusinessProfile(),
    supabase.from("categories").select("id, name, created_at").eq("user_id", user.id).order("name"),
    supabase.from("brands").select("id, name, created_at").eq("user_id", user.id).order("name"),
  ]);

  return {
    business,
    categories: categoriesResult.data ?? [],
    brands: brandsResult.data ?? [],
  };
}

export async function getRouteLookups() {
  const { supabase, user } = await verifySession();
  const [shopkeepers, brands, categories, business] = await Promise.all([
    supabase.from("shopkeepers").select("id, name").eq("user_id", user.id).order("name"),
    supabase.from("brands").select("id, name").eq("user_id", user.id).order("name"),
    supabase.from("categories").select("id, name").eq("user_id", user.id).order("name"),
    getBusinessProfile(),
  ]);

  return {
    shopkeepers: shopkeepers.data ?? [],
    brands: brands.data ?? [],
    categories: categories.data ?? [],
    business,
  };
}
