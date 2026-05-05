"use client";

import { Trash2 } from "lucide-react";
import type { UseFieldArrayReturn, UseFormReturn } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { InvoiceInput } from "@/lib/validations/invoice.schema";

export function InvoiceLineItems({
  form,
  items,
  products,
}: {
  form: UseFormReturn<InvoiceInput>;
  items: UseFieldArrayReturn<InvoiceInput, "items">;
  products: { id: string; name: string; unit: string; price_per_unit: string }[];
}) {
  return (
    <div className="space-y-3">
      <div className="hidden grid-cols-[56px_1.6fr_0.7fr_0.7fr_0.7fr_56px] gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 md:grid">
        <span>#</span>
        <span>Product</span>
        <span>Quantity</span>
        <span>Unit Price</span>
        <span>Total</span>
        <span />
      </div>
      {items.fields.map((field, index) => {
        const row = form.watch(`items.${index}`);
        const total = Number(row.quantity || 0) * Number(row.unit_price || 0);

        return (
          <div key={field.id} className="grid gap-3 rounded-3xl border border-border bg-white p-4 md:grid-cols-[56px_1.6fr_0.7fr_0.7fr_0.7fr_56px] md:items-end">
            <div className="space-y-2">
              <Label className="md:sr-only">#</Label>
              <div className="flex h-11 items-center rounded-2xl bg-slate-50 px-4 text-sm font-medium text-slate-600">{index + 1}</div>
            </div>
            <div className="space-y-2">
              <Label>Product</Label>
              <Select
                value={row.product_id ?? ""}
                onChange={(event) => {
                  const product = products.find((item) => item.id === event.target.value);
                  form.setValue(`items.${index}.product_id`, product?.id ?? null);
                  form.setValue(`items.${index}.product_name`, product?.name ?? "");
                  form.setValue(`items.${index}.product_unit`, product?.unit ?? "");
                  form.setValue(`items.${index}.unit_price`, Number(product?.price_per_unit ?? 0));
                }}
              >
                <option value="">Select product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>{product.name} - {product.unit}</option>
                ))}
              </Select>
              <p className="text-xs text-slate-500">{row.product_unit || "Unit will appear after product selection."}</p>
            </div>
            <div className="space-y-2">
              <Label>Quantity</Label>
              <Input type="number" step="0.01" {...form.register(`items.${index}.quantity`, { valueAsNumber: true })} />
            </div>
            <div className="space-y-2">
              <Label>Unit Price</Label>
              <Input type="number" step="0.01" {...form.register(`items.${index}.unit_price`, { valueAsNumber: true })} />
            </div>
            <div className="space-y-2">
              <Label>Total</Label>
              <div className="flex h-11 items-center rounded-2xl border border-border bg-slate-50 px-4 font-medium text-slate-950">Rs. {total.toFixed(2)}</div>
            </div>
            <div className="space-y-2">
              <Label className="md:sr-only">Remove</Label>
              <Button type="button" variant="outline" size="icon" onClick={() => items.remove(index)} disabled={items.fields.length === 1}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        );
      })}
      <Button type="button" variant="outline" onClick={() => items.append({ product_id: null, product_name: "", product_unit: "", quantity: 1, unit_price: 0, total_price: 0 })}>
        Add Row
      </Button>
    </div>
  );
}
