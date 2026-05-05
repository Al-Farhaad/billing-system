"use client";

import { useMemo } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import type { UseFieldArrayReturn, UseFormReturn } from "react-hook-form";

import type { InvoiceInput } from "@/lib/validations/invoice.schema";
import { calculateInvoice, deriveInvoiceStatus } from "@/lib/utils/calculate-invoice";

export function useInvoiceForm(defaultValues: InvoiceInput): {
  form: UseFormReturn<InvoiceInput>;
  items: UseFieldArrayReturn<InvoiceInput, "items">;
  summary: {
    subtotal: number;
    discountAmount: number;
    taxAmount: number;
    totalAmount: number;
    amountPaid: number;
    amountRemaining: number;
    status: InvoiceInput["status"];
  };
} {
  const form = useForm<InvoiceInput>({
    defaultValues,
  });

  const items = useFieldArray({
    control: form.control,
    name: "items",
  });

  const watched = useWatch({
    control: form.control,
  });

  const summary = useMemo(() => {
    const items = watched?.items ?? [];
    const discountType = watched?.discount_type ?? defaultValues.discount_type;
    const discountValue = watched?.discount_value ?? defaultValues.discount_value;
    const taxRate = watched?.tax_rate ?? defaultValues.tax_rate;
    const amountPaid = watched?.amount_paid ?? defaultValues.amount_paid;
    const status = watched?.status ?? defaultValues.status;
    const calculations = calculateInvoice({
      items: items.map((item) => ({
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
      })),
      discountType,
      discountValue: Number(discountValue),
      taxRate: Number(taxRate),
      amountPaid: Number(amountPaid),
    });

    return {
      ...calculations,
      status: status || deriveInvoiceStatus(calculations.amountPaid, calculations.amountRemaining),
    };
  }, [defaultValues.amount_paid, defaultValues.discount_type, defaultValues.discount_value, defaultValues.status, defaultValues.tax_rate, watched]);

  return {
    form,
    items,
    summary,
  };
}
