"use server";

import { actionError, actionSuccess, getActionContext, revalidateRoutes, type ActionState } from "@/lib/actions/common";
import { calculateInvoice, deriveInvoiceStatus } from "@/lib/utils/calculate-invoice";
import { generateInvoiceNumber } from "@/lib/utils/generate-invoice-number";
import { invoiceSchema, type InvoiceInput } from "@/lib/validations/invoice.schema";

export async function saveInvoice(input: InvoiceInput, finalize = false): Promise<ActionState<{ id: string }>> {
  const parsed = invoiceSchema.safeParse(input);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Invalid invoice details.");
  }

  const context = await getActionContext();
  if (!context.success) {
    return actionError(context.error);
  }

  const calculations = calculateInvoice({
    items: parsed.data.items.map((item) => ({
      quantity: item.quantity,
      unit_price: item.unit_price,
    })),
    discountType: parsed.data.discount_type,
    discountValue: parsed.data.discount_value,
    taxRate: parsed.data.tax_rate,
    amountPaid: parsed.data.amount_paid,
  });

  const autoStatus = deriveInvoiceStatus(calculations.amountPaid, calculations.amountRemaining);
  const invoiceNumber = parsed.data.id
    ? parsed.data.invoice_number
    : await generateInvoiceNumber(context.user.id);

  if (!invoiceNumber) {
    return actionError("We couldn’t generate an invoice number.");
  }

  const payload = {
    user_id: context.user.id,
    shopkeeper_id: parsed.data.shopkeeper_id,
    invoice_number: invoiceNumber,
    invoice_date: parsed.data.invoice_date,
    due_date: parsed.data.due_date || null,
    subtotal: calculations.subtotal.toFixed(2),
    discount_type: parsed.data.discount_type,
    discount_value: parsed.data.discount_value.toFixed(2),
    discount_amount: calculations.discountAmount.toFixed(2),
    tax_rate: parsed.data.tax_rate.toFixed(2),
    tax_amount: calculations.taxAmount.toFixed(2),
    total_amount: calculations.totalAmount.toFixed(2),
    amount_paid: calculations.amountPaid.toFixed(2),
    amount_remaining: calculations.amountRemaining.toFixed(2),
    status: finalize ? "sent" : parsed.data.status || autoStatus,
    notes: parsed.data.notes || null,
  } as const;

  const mutation = parsed.data.id
    ? context.supabase.from("invoices").update(payload).eq("id", parsed.data.id).select("id").single()
    : context.supabase.from("invoices").insert(payload).select("id").single();

  const { data, error } = await mutation;

  if (error || !data) {
    return actionError("We couldn’t save this invoice.");
  }

  if (parsed.data.id) {
    await context.supabase.from("invoice_items").delete().eq("invoice_id", parsed.data.id);
  }

  const itemsPayload = parsed.data.items.map((item) => ({
    invoice_id: data.id,
    product_id: item.product_id ?? null,
    product_name: item.product_name,
    product_unit: item.product_unit,
    quantity: item.quantity.toFixed(2),
    unit_price: item.unit_price.toFixed(2),
    total_price: (item.quantity * item.unit_price).toFixed(2),
  }));

  const { error: itemsError } = await context.supabase.from("invoice_items").insert(itemsPayload);
  if (itemsError) {
    return actionError("Invoice saved, but line items failed to persist.");
  }

  if (calculations.amountPaid > 0) {
    const { data: existingPayment } = await context.supabase
      .from("payments")
      .select("id")
      .eq("invoice_id", data.id)
      .limit(1)
      .maybeSingle();

    if (!existingPayment) {
      await context.supabase.from("payments").insert({
        user_id: context.user.id,
        invoice_id: data.id,
        shopkeeper_id: parsed.data.shopkeeper_id,
        amount: calculations.amountPaid.toFixed(2),
        payment_date: parsed.data.invoice_date,
        method: "cash",
        notes: "Initial payment captured on invoice creation",
      });
    }
  }

  revalidateRoutes(["/invoices", `/invoices/${data.id}`, "/dashboard", "/payments", "/reports"]);
  return actionSuccess({ id: data.id });
}

export async function deleteInvoice(id: string): Promise<ActionState<null>> {
  const context = await getActionContext();
  if (!context.success) {
    return actionError(context.error);
  }

  const { error } = await context.supabase.from("invoices").delete().eq("id", id);
  if (error) {
    return actionError("This invoice could not be deleted.");
  }

  revalidateRoutes(["/invoices", "/dashboard", "/reports", "/payments"]);
  return actionSuccess(null);
}

export async function markInvoiceAsSent(id: string): Promise<ActionState<null>> {
  const context = await getActionContext();
  if (!context.success) {
    return actionError(context.error);
  }

  const { error } = await context.supabase.from("invoices").update({ status: "sent" }).eq("id", id);
  if (error) {
    return actionError("Status could not be updated.");
  }

  revalidateRoutes(["/invoices", `/invoices/${id}`, "/dashboard"]);
  return actionSuccess(null);
}
