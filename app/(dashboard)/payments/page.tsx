import { Breadcrumb } from "@/components/layout/breadcrumb";
import { PaymentTable } from "@/components/payments/payment-table";
import { CurrencyDisplay } from "@/components/shared/currency-display";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getPaymentsPageData } from "@/lib/data";

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const data = await getPaymentsPageData(params);

  return (
    <div className="space-y-6">
      <PageHeader title="Payments" description="Track collections against invoice balances." breadcrumb={<Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Payments" }]} />} />
      <section className="grid gap-4 md:grid-cols-3">
        <Card><CardContent className="p-5"><p className="text-sm text-slate-500">Collected Today</p><p className="mt-3 text-2xl font-semibold"><CurrencyDisplay value={data.summary.today} /></p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-slate-500">Collected This Week</p><p className="mt-3 text-2xl font-semibold"><CurrencyDisplay value={data.summary.week} /></p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-slate-500">Collected This Month</p><p className="mt-3 text-2xl font-semibold"><CurrencyDisplay value={data.summary.month} /></p></CardContent></Card>
      </section>
      <Card>
        <CardContent className="grid gap-3 p-4 md:grid-cols-4">
          <Input name="start_date" type="date" defaultValue={typeof params.start_date === "string" ? params.start_date : ""} />
          <Input name="end_date" type="date" defaultValue={typeof params.end_date === "string" ? params.end_date : ""} />
          <select name="shopkeeper_id" defaultValue={typeof params.shopkeeper_id === "string" ? params.shopkeeper_id : ""} className="h-11 rounded-2xl border border-input bg-white px-4 text-sm">
            <option value="">All shopkeepers</option>
            {data.shopkeepers.map((shopkeeper) => <option key={shopkeeper.id} value={shopkeeper.id}>{shopkeeper.name}</option>)}
          </select>
          <select name="method" defaultValue={typeof params.method === "string" ? params.method : ""} className="h-11 rounded-2xl border border-input bg-white px-4 text-sm">
            <option value="">All methods</option>
            <option value="cash">Cash</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="upi">UPI</option>
            <option value="cheque">Cheque</option>
          </select>
        </CardContent>
      </Card>
      <PaymentTable rows={data.rows} />
    </div>
  );
}
