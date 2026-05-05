"use client";

import Link from "next/link";
import { createColumnHelper, type ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { markInvoiceAsSent } from "@/lib/actions/invoice.actions";
import { exportCsv } from "@/lib/utils/export-csv";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CurrencyDisplay } from "@/components/shared/currency-display";
import { DataTable } from "@/components/shared/data-table";
import { DateDisplay } from "@/components/shared/date-display";
import { InvoiceStatusBadge } from "@/components/invoices/invoice-status-badge";

type Row = {
  id: string;
  invoice_number: string;
  shopkeeper_name: string;
  invoice_date: string;
  due_date: string | null;
  total_amount: string;
  amount_paid: string;
  amount_remaining: string;
  status: string;
};

const columnHelper = createColumnHelper<Row>();

export function InvoiceTable({
  data,
  editBaseHref,
}: {
  data: Row[];
  editBaseHref?: string;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);

  const columns = [
    columnHelper.display({
      id: "select",
      header: "",
      cell: ({ row }) => (
        <Checkbox
          checked={selected.includes(row.original.id)}
          onCheckedChange={(checked) => {
            setSelected((current) => checked ? [...current, row.original.id] : current.filter((item) => item !== row.original.id));
          }}
        />
      ),
    }),
    columnHelper.accessor("invoice_number", { header: "Invoice Number", cell: (info) => <span className="font-medium text-slate-950">{info.getValue()}</span> }),
    columnHelper.accessor("shopkeeper_name", { header: "Shopkeeper" }),
    columnHelper.accessor("invoice_date", { header: "Invoice Date", cell: (info) => <DateDisplay value={info.getValue()} /> }),
    columnHelper.accessor("due_date", { header: "Due Date", cell: (info) => <DateDisplay value={info.getValue()} /> }),
    columnHelper.accessor("total_amount", { header: "Total Amount", cell: (info) => <CurrencyDisplay value={info.getValue()} /> }),
    columnHelper.accessor("amount_paid", { header: "Amount Paid", cell: (info) => <CurrencyDisplay value={info.getValue()} /> }),
    columnHelper.accessor("amount_remaining", { header: "Amount Remaining", cell: (info) => <CurrencyDisplay value={info.getValue()} /> }),
    columnHelper.accessor("status", { header: "Status", cell: (info) => <InvoiceStatusBadge status={info.getValue()} /> }),
    columnHelper.display({
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button asChild size="sm" variant="outline"><Link href={`/invoices/${row.original.id}`}>View</Link></Button>
          <Button asChild size="sm"><Link href={editBaseHref ? `${editBaseHref}${editBaseHref.includes("?") ? "&" : "?"}edit=${row.original.id}` : `/invoices/${row.original.id}/edit`}>Edit</Link></Button>
        </div>
      ),
    }),
  ] as unknown as ColumnDef<Row>[];

  const selectedRows = data.filter((row) => selected.includes(row.id));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            exportCsv({
              filename: "invoices.csv",
              rows: selectedRows.length > 0 ? selectedRows : data,
            })
          }
        >
          Export Selected as CSV
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={async () => {
            if (selected.length === 0) {
              toast.error("Select at least one invoice first.");
              return;
            }

            const results = await Promise.all(selected.map((id) => markInvoiceAsSent(id)));
            const failed = results.find((result) => !result.success);

            if (failed) {
              toast.error(failed.error ?? "Some invoices could not be updated.");
              return;
            }

            toast.success("Selected invoices marked as sent.");
            setSelected([]);
            router.refresh();
          }}
        >
          Mark as Sent
        </Button>
      </div>
      <DataTable columns={columns} data={data} />
    </div>
  );
}
