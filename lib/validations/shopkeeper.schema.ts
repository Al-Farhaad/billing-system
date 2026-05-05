import { z } from "zod";

export const shopkeeperSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Name is required."),
  shop_name: z.preprocess((value) => (value === "" ? null : value), z.string().trim().optional().nullable()),
  phone: z.preprocess((value) => (value === "" ? null : value), z.string().trim().optional().nullable()),
  address: z.preprocess((value) => (value === "" ? null : value), z.string().trim().optional().nullable()),
  area: z.preprocess((value) => (value === "" ? null : value), z.string().trim().optional().nullable()),
  credit_limit: z.coerce.number().min(0, "Credit limit cannot be negative."),
  is_active: z.boolean().default(true),
});

export type ShopkeeperInput = z.infer<typeof shopkeeperSchema>;
