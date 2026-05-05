import { notFound } from "next/navigation";

import { Breadcrumb } from "@/components/layout/breadcrumb";
import { InvoiceForm } from "@/components/invoices/invoice-form";
import { PageHeader } from "@/components/shared/page-header";
import { getInvoiceFormData } from "@/lib/data";

export default async function EditInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getInvoiceFormData(id);
  if (!data.invoice) notFound();

  return (
    <div className="space-y-6">
      <PageHeader title="Edit Invoice" breadcrumb={<Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Invoices", href: "/invoices" }, { label: data.invoice.invoice_number }]} />} />
      <InvoiceForm
        defaultValues={{
          id: data.invoice.id,
          shopkeeper_id: data.invoice.shopkeeper_id,
          invoice_number: data.invoice.invoice_number,
          invoice_date: data.invoice.invoice_date,
          due_date: data.invoice.due_date ?? "",
          discount_type: data.invoice.discount_type,
          discount_value: Number(data.invoice.discount_value),
          tax_rate: Number(data.invoice.tax_rate),
          amount_paid: Number(data.invoice.amount_paid),
          status: data.invoice.status,
          notes: data.invoice.notes ?? "",
          items: data.items.map((item) => ({
            id: item.id,
            product_id: item.product_id,
            product_name: item.product_name,
            product_unit: item.product_unit,
            quantity: Number(item.quantity),
            unit_price: Number(item.unit_price),
            total_price: Number(item.total_price),
          })),
        }}
        shopkeepers={data.shopkeepers}
        products={data.products}
        nextInvoiceNumber={data.nextInvoiceNumber}
      />
    </div>
  );
}
