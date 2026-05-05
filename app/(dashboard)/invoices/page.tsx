import Link from "next/link";

import { Breadcrumb } from "@/components/layout/breadcrumb";
import { InvoiceForm } from "@/components/invoices/invoice-form";
import { InvoiceTable } from "@/components/invoices/invoice-table";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { RouteDialog } from "@/components/shared/route-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getInvoiceFormData, getInvoicesPageData } from "@/lib/data";

function getSingleParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function getBaseHref(params: Record<string, string | string[] | undefined>) {
  const nextParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (key === "modal" || key === "edit") {
      return;
    }

    if (typeof value === "string" && value) {
      nextParams.set(key, value);
    }
  });

  const search = nextParams.toString();
  return search ? `/invoices?${search}` : "/invoices";
}

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const data = await getInvoicesPageData(params);
  const editId = getSingleParam(params.edit);
  const createModalOpen = getSingleParam(params.modal) === "new";
  const editModalOpen = Boolean(editId);
  const baseHref = getBaseHref(params);
  const formData = createModalOpen || editModalOpen ? await getInvoiceFormData(editId) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        description="Create, review, and reconcile invoice activity."
        breadcrumb={<Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Invoices" }]} />}
        action={<Button asChild><Link href={`${baseHref}${baseHref.includes("?") ? "&" : "?"}modal=new`}>New Invoice</Link></Button>}
      />
      <Card>
        <CardContent className="p-4">
          <form className="grid gap-3 md:grid-cols-6">
            <Input name="q" defaultValue={typeof params.q === "string" ? params.q : ""} placeholder="Invoice or shopkeeper" />
            <select name="status" defaultValue={typeof params.status === "string" ? params.status : ""} className="h-11 rounded-2xl border border-input bg-white px-4 text-sm">
              <option value="">All statuses</option>
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="paid">Paid</option>
              <option value="partial">Partial</option>
              <option value="overdue">Overdue</option>
            </select>
            <select name="shopkeeper_id" defaultValue={typeof params.shopkeeper_id === "string" ? params.shopkeeper_id : ""} className="h-11 rounded-2xl border border-input bg-white px-4 text-sm">
              <option value="">All shopkeepers</option>
              {data.shopkeepers.map((shopkeeper) => <option key={shopkeeper.id} value={shopkeeper.id}>{shopkeeper.name}</option>)}
            </select>
            <Input name="start_date" type="date" defaultValue={typeof params.start_date === "string" ? params.start_date : ""} />
            <Input name="end_date" type="date" defaultValue={typeof params.end_date === "string" ? params.end_date : ""} />
            <Button type="submit" variant="outline">Apply Filters</Button>
          </form>
        </CardContent>
      </Card>
      {data.rows.length > 0 ? (
        <InvoiceTable data={data.rows} editBaseHref={baseHref} />
      ) : (
        <EmptyState
          title="No invoices found"
          description="Adjust your filters or create a fresh invoice."
          action={<Button asChild><Link href={`${baseHref}${baseHref.includes("?") ? "&" : "?"}modal=new`}>Create Invoice</Link></Button>}
        />
      )}
      {formData && createModalOpen ? (
        <RouteDialog
          open
          closeHref={baseHref}
          title="Create Invoice"
          description="Add a new invoice without leaving the ledger."
          className="max-h-[92vh] max-w-6xl overflow-y-auto"
        >
          <InvoiceForm
            defaultValues={{
              shopkeeper_id: typeof params.shopkeeper_id === "string" ? params.shopkeeper_id : "",
              invoice_number: formData.nextInvoiceNumber,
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
            shopkeepers={formData.shopkeepers}
            products={formData.products}
            nextInvoiceNumber={formData.nextInvoiceNumber}
            draftLabel="Create Draft"
            finalizeLabel="Create & Finalize"
            redirectTo={baseHref}
            cancelHref={baseHref}
          />
        </RouteDialog>
      ) : null}
      {formData && editModalOpen && formData.invoice ? (
        <RouteDialog
          open
          closeHref={baseHref}
          title={`Edit ${formData.invoice.invoice_number}`}
          description="Update line items, totals, and status in-place."
          className="max-h-[92vh] max-w-6xl overflow-y-auto"
        >
          <InvoiceForm
            defaultValues={{
              id: formData.invoice.id,
              shopkeeper_id: formData.invoice.shopkeeper_id,
              invoice_number: formData.invoice.invoice_number,
              invoice_date: formData.invoice.invoice_date,
              due_date: formData.invoice.due_date ?? "",
              discount_type: formData.invoice.discount_type,
              discount_value: Number(formData.invoice.discount_value),
              tax_rate: Number(formData.invoice.tax_rate),
              amount_paid: Number(formData.invoice.amount_paid),
              status: formData.invoice.status,
              notes: formData.invoice.notes ?? "",
              items: formData.items.map((item) => ({
                id: item.id,
                product_id: item.product_id,
                product_name: item.product_name,
                product_unit: item.product_unit,
                quantity: Number(item.quantity),
                unit_price: Number(item.unit_price),
                total_price: Number(item.total_price),
              })),
            }}
            shopkeepers={formData.shopkeepers}
            products={formData.products}
            nextInvoiceNumber={formData.nextInvoiceNumber}
            draftLabel="Update Draft"
            finalizeLabel="Update & Finalize"
            redirectTo={baseHref}
            cancelHref={baseHref}
          />
        </RouteDialog>
      ) : null}
    </div>
  );
}
