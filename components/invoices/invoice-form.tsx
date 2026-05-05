"use client";

import { useRouter } from "next/navigation";
import { startTransition, useState } from "react";
import { toast } from "sonner";

import { saveInvoice } from "@/lib/actions/invoice.actions";
import { useInvoiceForm } from "@/lib/hooks/use-invoice-form";
import type { InvoiceInput } from "@/lib/validations/invoice.schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { InvoiceLineItems } from "@/components/invoices/invoice-line-items";
import { InvoiceSummary } from "@/components/invoices/invoice-summary";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function InvoiceForm({
  defaultValues,
  shopkeepers,
  products,
  nextInvoiceNumber,
  onSuccess,
  onCancel,
  redirectTo,
  cancelHref,
  draftLabel = "Save as Draft",
  finalizeLabel = "Save & Finalize",
}: {
  defaultValues: InvoiceInput;
  shopkeepers: { id: string; name: string; shop_name: string | null; phone: string | null; credit_limit: string; area: string | null }[];
  products: { id: string; name: string; unit: string; price_per_unit: string }[];
  nextInvoiceNumber: string;
  onSuccess?: (id: string) => void;
  onCancel?: () => void;
  redirectTo?: string;
  cancelHref?: string;
  draftLabel?: string;
  finalizeLabel?: string;
}) {
  const router = useRouter();
  const [finalize, setFinalize] = useState(false);
  const { form, items, summary } = useInvoiceForm(defaultValues);
  const selectedShopkeeper = shopkeepers.find((item) => item.id === form.watch("shopkeeper_id"));

  return (
    <form
      onSubmit={form.handleSubmit((values: InvoiceInput) => {
        startTransition(async () => {
          const result = await saveInvoice(values, finalize);
          if (!result.success || !result.data) {
            toast.error(result.error);
            return;
          }

          toast.success(finalize ? "Invoice finalized." : "Draft saved.");
          onSuccess?.(result.data.id);
          if (redirectTo) {
            router.push(redirectTo);
          } else if (!onSuccess) {
            router.push(`/invoices/${result.data.id}`);
          }
          router.refresh();
        });
      })}
      className="grid gap-6 xl:grid-cols-[1.65fr_0.9fr]"
    >
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Invoice Header</CardTitle></CardHeader>
          <CardContent className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="shopkeeper_id">Shopkeeper</Label>
              <Select id="shopkeeper_id" {...form.register("shopkeeper_id")} defaultValue={defaultValues.shopkeeper_id}>
                <option value="">Select shopkeeper</option>
                {shopkeepers.map((shopkeeper) => (
                  <option key={shopkeeper.id} value={shopkeeper.id}>
                    {shopkeeper.name}{shopkeeper.shop_name ? ` - ${shopkeeper.shop_name}` : ""}
                  </option>
                ))}
              </Select>
              {selectedShopkeeper ? (
                <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                  <p className="font-medium text-slate-950">{selectedShopkeeper.shop_name ?? selectedShopkeeper.name}</p>
                  <p>{selectedShopkeeper.phone ?? "No phone"} - {selectedShopkeeper.area ?? "No area"}</p>
                  <p className="mt-2">Credit limit: Rs. {Number(selectedShopkeeper.credit_limit).toFixed(2)}</p>
                </div>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label>Invoice Number</Label>
              <div className="flex min-h-11 items-center rounded-2xl bg-blue-50 px-4 py-3 font-medium text-blue-700">
                {defaultValues.invoice_number || nextInvoiceNumber}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="invoice_date">Invoice Date</Label>
              <Input id="invoice_date" type="date" {...form.register("invoice_date")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="due_date">Due Date</Label>
              <Input id="due_date" type="date" {...form.register("due_date")} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Line Items</CardTitle></CardHeader>
          <CardContent>
            <InvoiceLineItems form={form} items={items} products={products} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Discount & Tax</CardTitle></CardHeader>
          <CardContent className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="discount_type">Discount Type</Label>
              <Select id="discount_type" {...form.register("discount_type")} defaultValue={defaultValues.discount_type}>
                <option value="flat">Flat Amount</option>
                <option value="percent">Percentage</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="discount_value">Discount Value</Label>
              <Input id="discount_value" type="number" step="0.01" {...form.register("discount_value", { valueAsNumber: true })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tax_rate">Tax Rate</Label>
              <Input id="tax_rate" type="number" step="0.01" {...form.register("tax_rate", { valueAsNumber: true })} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" {...form.register("notes")} />
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button type="submit" onClick={() => setFinalize(false)}>{draftLabel}</Button>
          <Button type="submit" variant="outline" onClick={() => setFinalize(true)}>{finalizeLabel}</Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              if (onCancel) {
                onCancel();
                return;
              }
              if (cancelHref) {
                router.push(cancelHref);
                return;
              }
              router.back();
            }}
          >
            Cancel
          </Button>
        </div>
      </div>

      <InvoiceSummary form={form} summary={summary} />
    </form>
  );
}
