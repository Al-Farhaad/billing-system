import { CurrencyDisplay } from "@/components/shared/currency-display";
import { DateDisplay } from "@/components/shared/date-display";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function PaymentTable({
  rows,
}: {
  rows: {
    id: string;
    payment_date: string;
    shopkeeper_name: string;
    invoice_number: string;
    amount: string;
    method: string;
    reference_number: string | null;
    notes: string | null;
  }[];
}) {
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-white">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Shopkeeper</TableHead>
              <TableHead>Invoice Number</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Reference</TableHead>
              <TableHead>Notes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell><DateDisplay value={row.payment_date} /></TableCell>
                <TableCell>{row.shopkeeper_name}</TableCell>
                <TableCell>{row.invoice_number}</TableCell>
                <TableCell><CurrencyDisplay value={row.amount} /></TableCell>
                <TableCell className="capitalize">{row.method.replace("_", " ")}</TableCell>
                <TableCell>{row.reference_number ?? "—"}</TableCell>
                <TableCell>{row.notes ?? "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
