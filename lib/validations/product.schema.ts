import { z } from "zod";

export const productSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Product name is required."),
  brand_id: z.preprocess((value) => (value === "" ? null : value), z.string().uuid().optional().nullable()),
  category_id: z.preprocess((value) => (value === "" ? null : value), z.string().uuid().optional().nullable()),
  unit: z.string().trim().min(1, "Unit is required."),
  price_per_unit: z.coerce.number().positive("Price per unit must be greater than zero."),
  is_active: z.boolean().default(true),
  new_brand_name: z.preprocess((value) => (value === "" ? null : value), z.string().trim().optional().nullable()),
  new_category_name: z.preprocess((value) => (value === "" ? null : value), z.string().trim().optional().nullable()),
});

export type ProductInput = z.infer<typeof productSchema>;
