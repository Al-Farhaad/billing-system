import type { TableRow } from "@/types/database.types";

export type InvoiceStatus = TableRow<"invoices">["status"];
export type DiscountType = TableRow<"invoices">["discount_type"];

export interface InvoiceLineItemInput {
  id?: string;
  product_id?: string | null;
  product_name: string;
  product_unit: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface InvoiceFormValues {
  id?: string;
  shopkeeper_id: string;
  invoice_number?: string;
  invoice_date: string;
  due_date?: string | null;
  discount_type: DiscountType;
  discount_value: number;
  tax_rate: number;
  amount_paid: number;
  status: InvoiceStatus;
  notes?: string;
  items: InvoiceLineItemInput[];
}

export interface InvoiceWithRelations extends TableRow<"invoices"> {
  shopkeeper: Pick<TableRow<"shopkeepers">, "id" | "name" | "shop_name" | "phone" | "address" | "area" | "credit_limit"> | null;
  items: TableRow<"invoice_items">[];
  payments: TableRow<"payments">[];
}
