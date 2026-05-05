import type { TableRow } from "@/types/database.types";

export type Shopkeeper = TableRow<"shopkeepers">;

export interface ShopkeeperSummary extends Shopkeeper {
  total_purchased: number;
  amount_paid: number;
  amount_due: number;
  total_invoices: number;
}
