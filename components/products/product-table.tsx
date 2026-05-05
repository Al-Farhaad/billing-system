"use client";

import { createColumnHelper, type ColumnDef } from "@tanstack/react-table";

import { CategoryBadge } from "@/components/products/category-badge";
import { CurrencyDisplay } from "@/components/shared/currency-display";
import { DataTable } from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { InvoiceStatusBadge } from "@/components/invoices/invoice-status-badge";
import type { ProductTableRow } from "@/types/product.types";

const columnHelper = createColumnHelper<ProductTableRow>();
const columns = [
  columnHelper.accessor("name", { header: "Name", cell: (info) => <span className="font-medium text-slate-950">{info.getValue()}</span> }),
  columnHelper.accessor("brand_name", { header: "Brand" }),
  columnHelper.accessor("category_name", { header: "Category", cell: (info) => <CategoryBadge name={info.getValue()} /> }),
  columnHelper.accessor("unit", { header: "Unit" }),
  columnHelper.accessor("price_per_unit", { header: "Price per Unit", cell: (info) => <CurrencyDisplay value={info.getValue()} /> }),
  columnHelper.accessor("is_active", { header: "Status", cell: (info) => <InvoiceStatusBadge status={info.getValue() ? "paid" : "draft"} /> }),
  columnHelper.display({
    id: "actions",
    header: "Actions",
    cell: ({ row, table }) => (
      <Button
        size="sm"
        onClick={() => ((table.options.meta as { onEdit?: (product: ProductTableRow) => void } | undefined)?.onEdit?.(row.original))}
      >
        Edit
      </Button>
    ),
  }),
] as unknown as ColumnDef<ProductTableRow>[];

export function ProductTable({
  data,
  onEdit,
}: {
  data: ProductTableRow[];
  onEdit: (product: ProductTableRow) => void;
}) {
  return <DataTable columns={columns} data={data} meta={{ onEdit }} />;
}
