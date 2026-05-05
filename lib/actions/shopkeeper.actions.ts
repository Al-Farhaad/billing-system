"use server";

import { actionError, actionSuccess, getActionContext, revalidateRoutes, type ActionState } from "@/lib/actions/common";
import { shopkeeperSchema, type ShopkeeperInput } from "@/lib/validations/shopkeeper.schema";

export async function upsertShopkeeper(input: ShopkeeperInput): Promise<ActionState<{ id: string }>> {
  const parsed = shopkeeperSchema.safeParse(input);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Invalid shopkeeper details.");
  }

  const context = await getActionContext();
  if (!context.success) {
    return actionError(context.error);
  }

  const payload = {
    user_id: context.user.id,
    ...parsed.data,
    credit_limit: parsed.data.credit_limit.toFixed(2),
  };

  const query = parsed.data.id
    ? context.supabase.from("shopkeepers").update(payload).eq("id", parsed.data.id).select("id").single()
    : context.supabase.from("shopkeepers").insert(payload).select("id").single();

  const { data, error } = await query;

  if (error || !data) {
    return actionError("We couldn’t save that shopkeeper. Please try again.");
  }

  revalidateRoutes(["/shopkeepers", `/shopkeepers/${data.id}`, "/dashboard", "/invoices/new"]);
  return actionSuccess({ id: data.id });
}

export async function deleteShopkeeper(id: string): Promise<ActionState<null>> {
  const context = await getActionContext();
  if (!context.success) {
    return actionError(context.error);
  }

  const { error } = await context.supabase.from("shopkeepers").delete().eq("id", id);
  if (error) {
    return actionError("This shopkeeper could not be deleted.");
  }

  revalidateRoutes(["/shopkeepers", "/dashboard"]);
  return actionSuccess(null);
}
