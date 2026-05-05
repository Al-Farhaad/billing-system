"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { CurrencyDisplay } from "@/components/shared/currency-display";
import { ExportButton } from "@/components/reports/export-button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { SalesTrendPoint, ShopkeeperReportRow } from "@/types/report.types";

export function SalesReport({ chartData, rows }: { chartData: SalesTrendPoint[]; rows: ShopkeeperReportRow[] }) {
  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-6">
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#2563eb" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
      <div className="flex justify-end"><ExportButton filename="sales-report.csv" rows={rows} /></div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Shopkeeper</TableHead><TableHead>Invoices Count</TableHead><TableHead>Total Billed</TableHead><TableHead>Total Collected</TableHead><TableHead>Outstanding</TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.shopkeeper_name}>
                  <TableCell>{row.shopkeeper_name}</TableCell>
                  <TableCell>{row.invoices_count}</TableCell>
                  <TableCell><CurrencyDisplay value={row.total_billed} /></TableCell>
                  <TableCell><CurrencyDisplay value={row.total_collected} /></TableCell>
                  <TableCell><CurrencyDisplay value={row.outstanding} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
