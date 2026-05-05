"use client";

import Link from "next/link";
import { createColumnHelper, type ColumnDef } from "@tanstack/react-table";

import { CurrencyDisplay } from "@/components/shared/currency-display";
import { DataTable } from "@/components/shared/data-table";
import { InvoiceStatusBadge } from "@/components/invoices/invoice-status-badge";
import { Button } from "@/components/ui/button";

type Row = {
  id: string;
  name: string;
  shop_name: string | null;
  area: string | null;
  phone: string | null;
  total_purchased: number;
  amount_due: number;
  is_active: boolean;
};

const columnHelper = createColumnHelper<Row>();

export function ShopkeeperTable({
  data,
  editBaseHref,
}: {
  data: Row[];
  editBaseHref?: string;
}) {
  const columns = [
    columnHelper.accessor("name", { header: "Name", cell: (info) => <span className="font-medium text-slate-950">{info.getValue()}</span> }),
    columnHelper.accessor("shop_name", { header: "Shop Name" }),
    columnHelper.accessor("area", { header: "Area" }),
    columnHelper.accessor("phone", { header: "Phone" }),
    columnHelper.accessor("total_purchased", { header: "Total Purchased", cell: (info) => <CurrencyDisplay value={info.getValue()} /> }),
    columnHelper.accessor("amount_due", { header: "Outstanding Due", cell: (info) => <CurrencyDisplay value={info.getValue()} /> }),
    columnHelper.accessor("is_active", { header: "Status", cell: (info) => <InvoiceStatusBadge status={info.getValue() ? "paid" : "draft"} /> }),
    columnHelper.display({
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm" variant="outline"><Link href={`/shopkeepers/${row.original.id}`}>View</Link></Button>
          <Button asChild size="sm">
            <Link href={editBaseHref ? `${editBaseHref}${editBaseHref.includes("?") ? "&" : "?"}edit=${row.original.id}` : `/shopkeepers/${row.original.id}/edit`}>
              Edit
            </Link>
          </Button>
        </div>
      ),
    }),
  ] as unknown as ColumnDef<Row>[];

  return <DataTable columns={columns} data={data} />;
}
