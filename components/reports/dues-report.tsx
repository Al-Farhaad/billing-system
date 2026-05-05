import { CurrencyDisplay } from "@/components/shared/currency-display";
import { DateDisplay } from "@/components/shared/date-display";
import { ExportButton } from "@/components/reports/export-button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function DuesReport({
  rows,
}: {
  rows: {
    shopkeeper_name: string;
    total_invoices: number;
    total_due: number;
    oldest_due_date: string | null;
    status: string;
  }[];
}) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end"><ExportButton filename="dues-report.csv" rows={rows} /></div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Shopkeeper</TableHead><TableHead>Total Invoices</TableHead><TableHead>Total Due</TableHead><TableHead>Oldest Due Date</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.shopkeeper_name}>
                  <TableCell>{row.shopkeeper_name}</TableCell>
                  <TableCell>{row.total_invoices}</TableCell>
                  <TableCell><CurrencyDisplay value={row.total_due} /></TableCell>
                  <TableCell><DateDisplay value={row.oldest_due_date} /></TableCell>
                  <TableCell className="capitalize">{row.status}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
