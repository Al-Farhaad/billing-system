"use server";

import { actionError, actionSuccess, getActionContext, revalidateRoutes, type ActionState } from "@/lib/actions/common";
import { paymentSchema, type PaymentInput } from "@/lib/validations/payment.schema";

export async function recordPayment(input: PaymentInput): Promise<ActionState<{ id: string }>> {
  const parsed = paymentSchema.safeParse(input);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Invalid payment details.");
  }

  const context = await getActionContext();
  if (!context.success) {
    return actionError(context.error);
  }

  const { data: invoice, error: invoiceError } = await context.supabase
    .from("invoices")
    .select("id, amount_paid, amount_remaining, total_amount")
    .eq("id", parsed.data.invoice_id)
    .single();

  if (invoiceError || !invoice) {
    return actionError("Invoice not found.");
  }

  if (parsed.data.amount > Number(invoice.amount_remaining)) {
    return actionError("Payment amount cannot exceed the remaining balance.");
  }

  const nextPaid = Number(invoice.amount_paid) + parsed.data.amount;
  const nextRemaining = Math.max(Number(invoice.total_amount) - nextPaid, 0);
  const nextStatus = nextRemaining === 0 ? "paid" : "partial";

  const { data, error } = await context.supabase
    .from("payments")
    .insert({
      user_id: context.user.id,
      invoice_id: parsed.data.invoice_id,
      shopkeeper_id: parsed.data.shopkeeper_id,
      amount: parsed.data.amount.toFixed(2),
      payment_date: parsed.data.payment_date,
      method: parsed.data.method,
      reference_number: parsed.data.reference_number,
      notes: parsed.data.notes,
    })
    .select("id")
    .single();

  if (error || !data) {
    return actionError("We couldn’t record this payment.");
  }

  await context.supabase
    .from("invoices")
    .update({
      amount_paid: nextPaid.toFixed(2),
      amount_remaining: nextRemaining.toFixed(2),
      status: nextStatus,
    })
    .eq("id", parsed.data.invoice_id);

  revalidateRoutes(["/payments", `/invoices/${parsed.data.invoice_id}`, "/dashboard", "/reports"]);
  return actionSuccess({ id: data.id });
}
