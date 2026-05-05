import Link from "next/link";
import { notFound } from "next/navigation";

import { Breadcrumb } from "@/components/layout/breadcrumb";
import { CurrencyDisplay } from "@/components/shared/currency-display";
import { DateDisplay } from "@/components/shared/date-display";
import { PageHeader } from "@/components/shared/page-header";
import { ShopkeeperCard } from "@/components/shopkeepers/shopkeeper-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getShopkeeperDetail } from "@/lib/data";
import { InvoiceStatusBadge } from "@/components/invoices/invoice-status-badge";

export default async function ShopkeeperDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getShopkeeperDetail(id);
  if (!data) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={data.shopkeeper.name}
        description={data.shopkeeper.shop_name ?? "Shopkeeper profile"}
        breadcrumb={<Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Shopkeepers", href: "/shopkeepers" }, { label: data.shopkeeper.name }]} />}
        action={<Button asChild><Link href={`/invoices/new?shopkeeper_id=${id}`}>New Invoice</Link></Button>}
      />
      <Card>
        <CardContent className="grid gap-4 p-6 md:grid-cols-2 xl:grid-cols-4">
          <div><p className="text-sm text-slate-500">Phone</p><p className="mt-2 font-medium text-slate-950">{data.shopkeeper.phone ?? "—"}</p></div>
          <div><p className="text-sm text-slate-500">Area</p><p className="mt-2 font-medium text-slate-950">{data.shopkeeper.area ?? "—"}</p></div>
          <div><p className="text-sm text-slate-500">Credit limit</p><p className="mt-2 font-medium text-slate-950"><CurrencyDisplay value={data.shopkeeper.credit_limit} /></p></div>
          <div><p className="text-sm text-slate-500">Address</p><p className="mt-2 font-medium text-slate-950">{data.shopkeeper.address ?? "—"}</p></div>
        </CardContent>
      </Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <ShopkeeperCard label="Total invoices" value={String(data.summary.totalInvoices)} />
        <ShopkeeperCard label="Total amount" value={data.summary.totalAmount} />
        <ShopkeeperCard label="Amount paid" value={data.summary.amountPaid} />
        <ShopkeeperCard label="Amount due" value={data.summary.amountDue} />
      </div>
      <Tabs defaultValue="invoices">
        <TabsList>
          <TabsTrigger value="invoices">Invoice History</TabsTrigger>
          <TabsTrigger value="payments">Payment History</TabsTrigger>
        </TabsList>
        <TabsContent value="invoices">
          <Card>
            <CardHeader><CardTitle>Invoice history</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Invoice</TableHead><TableHead>Date</TableHead><TableHead>Total</TableHead><TableHead>Paid</TableHead><TableHead>Due</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {data.invoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell><Link className="font-medium text-primary" href={`/invoices/${invoice.id}`}>{invoice.invoice_number}</Link></TableCell>
                      <TableCell><DateDisplay value={invoice.invoice_date} /></TableCell>
                      <TableCell><CurrencyDisplay value={invoice.total_amount} /></TableCell>
                      <TableCell><CurrencyDisplay value={invoice.amount_paid} /></TableCell>
                      <TableCell><CurrencyDisplay value={invoice.amount_remaining} /></TableCell>
                      <TableCell><InvoiceStatusBadge status={invoice.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="payments">
          <Card>
            <CardHeader><CardTitle>Payment history</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Amount</TableHead><TableHead>Method</TableHead><TableHead>Reference</TableHead></TableRow></TableHeader>
                <TableBody>
                  {data.payments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell><DateDisplay value={payment.payment_date} /></TableCell>
                      <TableCell><CurrencyDisplay value={payment.amount} /></TableCell>
                      <TableCell className="capitalize">{payment.method.replace("_", " ")}</TableCell>
                      <TableCell>{payment.reference_number ?? "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
