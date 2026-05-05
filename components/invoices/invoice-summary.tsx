"use client";

import type { InvoiceInput } from "@/lib/validations/invoice.schema";
import type { UseFormReturn } from "react-hook-form";
import { CurrencyDisplay } from "@/components/shared/currency-display";
import { InvoiceStatusBadge } from "@/components/invoices/invoice-status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

export function InvoiceSummary({
  form,
  summary,
}: {
  form: UseFormReturn<InvoiceInput>;
  summary: {
    subtotal: number;
    discountAmount: number;
    taxAmount: number;
    totalAmount: number;
    amountPaid: number;
    amountRemaining: number;
    status: string;
  };
}) {
  const items = form.watch("items") as InvoiceInput["items"];

  return (
    <Card className="xl:sticky xl:top-4">
      <CardHeader>
        <CardTitle>Live Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {items.map((item, index) => (
            <div key={`${item.product_name}-${index}`} className="flex items-start justify-between gap-3 text-sm">
              <div className="min-w-0">
                <p className="font-medium text-slate-800">{item.product_name || `Line item ${index + 1}`}</p>
                <p className="text-slate-500">{item.quantity} x Rs. {item.unit_price}</p>
              </div>
              <CurrencyDisplay value={item.quantity * item.unit_price} />
            </div>
          ))}
        </div>
        <div className="space-y-2 rounded-2xl bg-slate-50 p-4 text-sm">
          <div className="flex items-center justify-between"><span>Subtotal</span><CurrencyDisplay value={summary.subtotal} /></div>
          <div className="flex items-center justify-between text-red-600"><span>Discount</span><CurrencyDisplay value={summary.discountAmount} /></div>
          <div className="flex items-center justify-between text-blue-600"><span>Tax</span><CurrencyDisplay value={summary.taxAmount} /></div>
          <div className="flex items-center justify-between border-t border-border pt-2 text-lg font-semibold text-slate-950"><span>Total</span><CurrencyDisplay value={summary.totalAmount} /></div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="amount_paid">Amount Paid</Label>
          <Input id="amount_paid" type="number" step="0.01" {...form.register("amount_paid", { valueAsNumber: true })} />
        </div>
        <div className="rounded-2xl border border-border bg-white p-4">
          <p className="text-sm text-slate-500">Amount Remaining</p>
          <p className="mt-2 text-2xl font-semibold text-red-600"><CurrencyDisplay value={summary.amountRemaining} /></p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select id="status" value={String(form.watch("status"))} onChange={(event) => form.setValue("status", event.target.value as InvoiceInput["status"])}>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
            <option value="overdue">Overdue</option>
          </Select>
          <InvoiceStatusBadge status={summary.status} />
        </div>
      </CardContent>
    </Card>
  );
}
