import type { TableRow } from "@/types/database.types";

export interface ProductWithRelations extends TableRow<"products"> {
  brand: Pick<TableRow<"brands">, "id" | "name"> | null;
  category: Pick<TableRow<"categories">, "id" | "name"> | null;
}

export interface ProductTableRow extends Omit<TableRow<"products">, "user_id"> {
  brand_name: string;
  category_name: string;
}
