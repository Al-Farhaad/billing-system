"use server";

import { actionError, actionSuccess, getActionContext, revalidateRoutes, type ActionState } from "@/lib/actions/common";

export interface BusinessSettingsInput {
  name: string;
  logo_url?: string | null;
  address?: string | null;
  city?: string | null;
  phone?: string | null;
  email?: string | null;
  tax_id?: string | null;
  invoice_prefix: string;
  next_invoice_number: number;
  currency: string;
  tagline?: string | null;
}

export async function updateBusinessProfile(input: BusinessSettingsInput): Promise<ActionState<null>> {
  const context = await getActionContext();
  if (!context.success) {
    return actionError(context.error);
  }

  const { error } = await context.supabase
    .from("businesses")
    .update({
      ...input,
      next_invoice_number: input.next_invoice_number,
    })
    .eq("user_id", context.user.id);

  if (error) {
    return actionError("Business profile could not be updated.");
  }

  revalidateRoutes(["/settings", "/dashboard", "/invoices"]);
  return actionSuccess(null);
}

export async function upsertLookup(table: "brands" | "categories", name: string, id?: string): Promise<ActionState<{ id: string }>> {
  const context = await getActionContext();
  if (!context.success) {
    return actionError(context.error);
  }

  const payload = {
    user_id: context.user.id,
    name,
  };

  const query = id
    ? context.supabase.from(table).update(payload).eq("id", id).select("id").single()
    : context.supabase.from(table).insert(payload).select("id").single();

  const { data, error } = await query;
  if (error || !data) {
    return actionError("This value could not be saved.");
  }

  revalidateRoutes(["/settings", "/products", "/invoices/new"]);
  return actionSuccess({ id: data.id });
}

export async function deleteLookup(table: "brands" | "categories", id: string): Promise<ActionState<null>> {
  const context = await getActionContext();
  if (!context.success) {
    return actionError(context.error);
  }

  const { error } = await context.supabase.from(table).delete().eq("id", id);
  if (error) {
    return actionError("This value could not be deleted.");
  }

  revalidateRoutes(["/settings", "/products"]);
  return actionSuccess(null);
}
