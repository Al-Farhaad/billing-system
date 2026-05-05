import { Breadcrumb } from "@/components/layout/breadcrumb";
import { InvoiceForm } from "@/components/invoices/invoice-form";
import { PageHeader } from "@/components/shared/page-header";
import { getInvoiceFormData } from "@/lib/data";

export default async function NewInvoicePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const data = await getInvoiceFormData();

  return (
    <div className="space-y-6">
      <PageHeader title="New Invoice" breadcrumb={<Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Invoices", href: "/invoices" }, { label: "New" }]} />} />
      <InvoiceForm
        defaultValues={{
          shopkeeper_id: typeof params.shopkeeper_id === "string" ? params.shopkeeper_id : "",
          invoice_number: data.nextInvoiceNumber,
          invoice_date: new Date().toISOString().slice(0, 10),
          due_date: "",
          discount_type: "flat",
          discount_value: 0,
          tax_rate: 0,
          amount_paid: 0,
          status: "draft",
          notes: "",
          items: [{ product_id: null, product_name: "", product_unit: "", quantity: 1, unit_price: 0, total_price: 0 }],
        }}
        shopkeepers={data.shopkeepers}
        products={data.products}
        nextInvoiceNumber={data.nextInvoiceNumber}
      />
    </div>
  );
}
