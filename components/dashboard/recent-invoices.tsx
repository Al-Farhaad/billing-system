import Link from "next/link";

import { CurrencyDisplay } from "@/components/shared/currency-display";
import { DateDisplay } from "@/components/shared/date-display";
import { InvoiceStatusBadge } from "@/components/invoices/invoice-status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function RecentInvoices({
  rows,
}: {
  rows: {
    id: string;
    invoice_number: string;
    invoice_date: string;
    total_amount: string;
    status: string;
    shopkeepers: { name: string } | null;
  }[];
}) {
  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle>Recent invoices</CardTitle>
        <Button asChild variant="outline" size="sm">
          <Link href="/invoices">View all</Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 md:hidden">
          {rows.map((row) => (
            <div key={row.id} className="rounded-2xl border border-border p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-slate-950">{row.invoice_number}</p>
                  <p className="text-sm text-slate-500">{row.shopkeepers?.name ?? "Unknown"}</p>
                </div>
                <InvoiceStatusBadge status={row.status} />
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 text-sm text-slate-500">
                <DateDisplay value={row.invoice_date} />
                <CurrencyDisplay value={row.total_amount} />
              </div>
              <div className="mt-3">
                <Button asChild size="sm" variant="outline">
                  <Link href={`/invoices/${row.id}`}>Open</Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
        <div className="hidden overflow-x-auto md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Shopkeeper</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium text-slate-950">{row.invoice_number}</TableCell>
                  <TableCell>{row.shopkeepers?.name ?? "Unknown"}</TableCell>
                  <TableCell><DateDisplay value={row.invoice_date} /></TableCell>
                  <TableCell><CurrencyDisplay value={row.total_amount} /></TableCell>
                  <TableCell><InvoiceStatusBadge status={row.status} /></TableCell>
                  <TableCell>
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/invoices/${row.id}`}>Open</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
