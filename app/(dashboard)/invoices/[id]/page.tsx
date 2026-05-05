import Link from "next/link";
import { notFound } from "next/navigation";
import { redirect } from "next/navigation";

import { deleteInvoice, markInvoiceAsSent } from "@/lib/actions/invoice.actions";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { CurrencyDisplay } from "@/components/shared/currency-display";
import { DateDisplay } from "@/components/shared/date-display";
import { PageHeader } from "@/components/shared/page-header";
import { InvoicePdfDownloadButton } from "@/components/invoices/invoice-pdf";
import { InvoiceStatusBadge } from "@/components/invoices/invoice-status-badge";
import { PaymentDialog } from "@/components/invoices/payment-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getInvoiceDetail } from "@/lib/data";

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getInvoiceDetail(id);
  if (!data) notFound();

  async function handleMarkAsSent() {
    "use server";
    await markInvoiceAsSent(id);
  }

  async function handleDeleteInvoice() {
    "use server";
    await deleteInvoice(id);
    redirect("/invoices");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={data.invoice.invoice_number}
        description="Invoice detail, payment trail, and PDF export."
        breadcrumb={<Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Invoices", href: "/invoices" }, { label: data.invoice.invoice_number }]} />}
        action={
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline"><Link href={`/invoices/${id}/edit`}>Edit</Link></Button>
            <InvoicePdfDownloadButton business={{ name: data.business?.name ?? "", address: data.business?.address ?? null, phone: data.business?.phone ?? null, email: data.business?.email ?? null, tax_id: data.business?.tax_id ?? null, tagline: data.business?.tagline ?? null }} invoice={data.invoice} shopkeeper={data.shopkeeper} items={data.items} />
            <PaymentDialog invoiceId={id} shopkeeperId={data.invoice.shopkeeper_id} defaultAmount={Number(data.invoice.amount_remaining)} />
            <form action={handleMarkAsSent}><Button variant="outline">Mark as Sent</Button></form>
            <form action={handleDeleteInvoice}><Button variant="destructive">Delete</Button></form>
          </div>
        }
      />
      <Card>
        <CardContent className="grid gap-4 p-6 lg:grid-cols-[1fr_auto]">
          <div>
            <h2 className="text-2xl font-semibold text-slate-950">{data.business?.name}</h2>
            <p className="mt-2 text-sm text-slate-500">{data.business?.address} {data.business?.city}</p>
            <p className="text-sm text-slate-500">{data.business?.phone} · {data.business?.email}</p>
          </div>
          <div className="space-y-2 text-right">
            <InvoiceStatusBadge status={data.invoice.status} />
            <p className="text-sm text-slate-500">Invoice Date: <DateDisplay value={data.invoice.invoice_date} /></p>
            <p className="text-sm text-slate-500">Due Date: <DateDisplay value={data.invoice.due_date} /></p>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Bill To</CardTitle></CardHeader>
        <CardContent className="text-sm text-slate-600">
          <p className="font-medium text-slate-950">{data.shopkeeper?.name}</p>
          <p>{data.shopkeeper?.shop_name}</p>
          <p>{data.shopkeeper?.address}</p>
          <p>{data.shopkeeper?.phone}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Line Items</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>#</TableHead><TableHead>Product</TableHead><TableHead>Unit</TableHead><TableHead>Qty</TableHead><TableHead>Unit Price</TableHead><TableHead>Total</TableHead></TableRow></TableHeader>
            <TableBody>
              {data.items.map((item, index) => (
                <TableRow key={item.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell className="font-medium text-slate-950">{item.product_name}</TableCell>
                  <TableCell>{item.product_unit}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell><CurrencyDisplay value={item.unit_price} /></TableCell>
                  <TableCell><CurrencyDisplay value={item.total_price} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader><CardTitle>Payment History</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Amount</TableHead><TableHead>Method</TableHead><TableHead>Reference</TableHead><TableHead>Notes</TableHead></TableRow></TableHeader>
              <TableBody>
                {data.payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell><DateDisplay value={payment.payment_date} /></TableCell>
                    <TableCell><CurrencyDisplay value={payment.amount} /></TableCell>
                    <TableCell className="capitalize">{payment.method.replace("_", " ")}</TableCell>
                    <TableCell>{payment.reference_number ?? "—"}</TableCell>
                    <TableCell>{payment.notes ?? "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Financial Summary</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between"><span>Subtotal</span><CurrencyDisplay value={data.invoice.subtotal} /></div>
            <div className="flex items-center justify-between text-red-600"><span>Discount</span><CurrencyDisplay value={data.invoice.discount_amount} /></div>
            <div className="flex items-center justify-between text-blue-600"><span>Tax</span><CurrencyDisplay value={data.invoice.tax_amount} /></div>
            <div className="flex items-center justify-between border-t border-border pt-3 text-lg font-semibold text-slate-950"><span>Total</span><CurrencyDisplay value={data.invoice.total_amount} /></div>
            <div className="flex items-center justify-between text-emerald-600"><span>Amount Paid</span><CurrencyDisplay value={data.invoice.amount_paid} /></div>
            <div className="flex items-center justify-between text-red-600"><span>Amount Remaining</span><CurrencyDisplay value={data.invoice.amount_remaining} /></div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
