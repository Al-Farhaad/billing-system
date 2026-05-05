"use server";

import { actionError, actionSuccess, getActionContext, revalidateRoutes, type ActionState } from "@/lib/actions/common";
import { productSchema, type ProductInput } from "@/lib/validations/product.schema";

async function ensureLookupId(
  table: "brands" | "categories",
  userId: string,
  name: string,
  supabase: Awaited<ReturnType<typeof import("@/lib/supabase/server").createSupabaseServerClient>>,
) {
  const { data: existing } = await supabase.from(table).select("id").eq("user_id", userId).ilike("name", name).maybeSingle();
  if (existing) {
    return existing.id;
  }

  const { data, error } = await supabase.from(table).insert({ user_id: userId, name }).select("id").single();
  if (error || !data) {
    return null;
  }

  return data.id;
}

export async function upsertProduct(input: ProductInput): Promise<ActionState<{ id: string }>> {
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Invalid product details.");
  }

  const context = await getActionContext();
  if (!context.success) {
    return actionError(context.error);
  }

  const brandId =
    parsed.data.new_brand_name && parsed.data.new_brand_name.length > 0
      ? await ensureLookupId("brands", context.user.id, parsed.data.new_brand_name, context.supabase)
      : parsed.data.brand_id;
  const categoryId =
    parsed.data.new_category_name && parsed.data.new_category_name.length > 0
      ? await ensureLookupId("categories", context.user.id, parsed.data.new_category_name, context.supabase)
      : parsed.data.category_id;

  const payload = {
    user_id: context.user.id,
    name: parsed.data.name,
    brand_id: brandId,
    category_id: categoryId,
    unit: parsed.data.unit,
    price_per_unit: parsed.data.price_per_unit.toFixed(2),
    is_active: parsed.data.is_active,
  };

  const query = parsed.data.id
    ? context.supabase.from("products").update(payload).eq("id", parsed.data.id).select("id").single()
    : context.supabase.from("products").insert(payload).select("id").single();

  const { data, error } = await query;
  if (error || !data) {
    return actionError("We couldn’t save that product.");
  }

  revalidateRoutes(["/products", "/settings", "/invoices/new", "/dashboard"]);
  return actionSuccess({ id: data.id });
}

export async function deleteProduct(id: string): Promise<ActionState<null>> {
  const context = await getActionContext();
  if (!context.success) {
    return actionError(context.error);
  }

  const { error } = await context.supabase.from("products").delete().eq("id", id);
  if (error) {
    return actionError("This product could not be deleted.");
  }

  revalidateRoutes(["/products", "/dashboard"]);
  return actionSuccess(null);
}
