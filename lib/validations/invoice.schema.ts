import { z } from "zod";

export const invoiceItemSchema = z.object({
  id: z.string().uuid().optional(),
  product_id: z.string().uuid().optional().nullable(),
  product_name: z.string().trim().min(1, "Product is required."),
  product_unit: z.string().trim().min(1, "Unit is required."),
  quantity: z.coerce.number().min(0.01, "Quantity must be at least 0.01."),
  unit_price: z.coerce.number().min(0, "Unit price cannot be negative."),
  total_price: z.coerce.number().min(0, "Line total cannot be negative."),
});

export const invoiceSchema = z.object({
  id: z.string().uuid().optional(),
  shopkeeper_id: z.string().uuid("Shopkeeper is required."),
  invoice_number: z.string().trim().optional(),
  invoice_date: z.string().min(1, "Invoice date is required."),
  due_date: z.string().optional().nullable(),
  discount_type: z.enum(["flat", "percent"]).default("flat"),
  discount_value: z.coerce.number().min(0, "Discount value cannot be negative."),
  tax_rate: z.coerce.number().min(0, "Tax rate cannot be negative."),
  amount_paid: z.coerce.number().min(0, "Amount paid cannot be negative."),
  status: z.enum(["draft", "sent", "paid", "partial", "overdue"]).default("draft"),
  notes: z.string().trim().optional(),
  items: z.array(invoiceItemSchema).min(1, "At least one line item is required."),
});

export type InvoiceInput = z.infer<typeof invoiceSchema>;
