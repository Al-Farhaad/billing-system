import type { DiscountType } from "@/types/invoice.types";

export interface InvoiceCalculationInput {
  items: {
    quantity: number;
    unit_price: number;
  }[];
  discountType: DiscountType;
  discountValue: number;
  taxRate: number;
  amountPaid: number;
}

export function calculateInvoice({
  items,
  discountType,
  discountValue,
  taxRate,
  amountPaid,
}: InvoiceCalculationInput) {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
  const discountAmount =
    discountType === "percent" ? subtotal * (discountValue / 100) : discountValue;
  const clampedDiscountAmount = Math.min(Math.max(discountAmount, 0), subtotal);
  const taxableBase = subtotal - clampedDiscountAmount;
  const taxAmount = taxableBase * (taxRate / 100);
  const totalAmount = taxableBase + taxAmount;
  const normalizedPaid = Math.min(Math.max(amountPaid, 0), totalAmount);
  const amountRemaining = Math.max(totalAmount - normalizedPaid, 0);

  return {
    subtotal,
    discountAmount: clampedDiscountAmount,
    taxAmount,
    totalAmount,
    amountPaid: normalizedPaid,
    amountRemaining,
  };
}

export function deriveInvoiceStatus(amountPaid: number, amountRemaining: number) {
  if (amountRemaining === 0) {
    return "paid" as const;
  }

  if (amountPaid > 0 && amountRemaining > 0) {
    return "partial" as const;
  }

  return "draft" as const;
}
