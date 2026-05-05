export interface SalesTrendPoint {
  label: string;
  revenue: number;
  invoices: number;
}

export interface StatusBreakdownPoint {
  status: string;
  value: number;
}

export interface ShopkeeperReportRow {
  shopkeeper_name: string;
  invoices_count: number;
  total_billed: number;
  total_collected: number;
  outstanding: number;
}

export interface ProductReportRow {
  product_name: string;
  category_name: string;
  brand_name: string;
  quantity_sold: number;
  revenue: number;
}

export interface CategoryReportRow {
  category_name: string;
  total_quantity: number;
  total_revenue: number;
}
