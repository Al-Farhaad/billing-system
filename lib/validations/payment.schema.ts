import { z } from "zod";

export const paymentSchema = z.object({
  id: z.string().uuid().optional(),
  invoice_id: z.string().uuid("Invoice is required."),
  shopkeeper_id: z.string().uuid("Shopkeeper is required."),
  amount: z.coerce.number().positive("Amount must be greater than zero."),
  payment_date: z.string().min(1, "Payment date is required."),
  method: z.enum(["cash", "bank_transfer", "upi", "cheque"]),
  reference_number: z.preprocess((value) => (value === "" ? null : value), z.string().trim().optional().nullable()),
  notes: z.preprocess((value) => (value === "" ? null : value), z.string().trim().optional().nullable()),
});

export type PaymentInput = z.infer<typeof paymentSchema>;
