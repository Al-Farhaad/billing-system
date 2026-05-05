import Link from "next/link";
import { AlertTriangle, FilePlus2, PackagePlus, UserPlus } from "lucide-react";

import { DuesChart } from "@/components/dashboard/dues-chart";
import { RecentInvoices } from "@/components/dashboard/recent-invoices";
import { SalesChart } from "@/components/dashboard/sales-chart";
import { StatsCard } from "@/components/dashboard/stats-card";
import { TopShopkeepers } from "@/components/dashboard/top-shopkeepers";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { CurrencyDisplay } from "@/components/shared/currency-display";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDashboardData } from "@/lib/data";

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Track sales, dues, and recent distribution activity."
        breadcrumb={<Breadcrumb items={[{ label: "Dashboard" }]} />}
        action={
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild variant="outline"><Link href="/shopkeepers/new"><UserPlus className="h-4 w-4" /> New Shopkeeper</Link></Button>
            <Button asChild variant="outline"><Link href="/products/new"><PackagePlus className="h-4 w-4" /> New Product</Link></Button>
            <Button asChild><Link href="/invoices/new"><FilePlus2 className="h-4 w-4" /> New Invoice</Link></Button>
          </div>
        }
      />

      {data.stats.overdueCount > 0 ? (
        <div className="flex items-center gap-3 rounded-3xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          <AlertTriangle className="h-5 w-5" />
          <span>{data.stats.overdueCount} invoice(s) are overdue and need follow-up.</span>
        </div>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatsCard title="Revenue this month" value={<CurrencyDisplay value={data.stats.revenueThisMonth} />} hint="Paid and partial invoices this month" accent="bg-[#fdf4e8]" />
        <StatsCard title="Outstanding dues" value={<CurrencyDisplay value={data.stats.outstandingDues} />} hint="Remaining balances across all invoices" accent="bg-[#eaf5ed]" />
        <StatsCard title="Invoices this month" value={data.stats.invoicesThisMonth} hint="Total invoices created this month" accent="bg-[#ebf2ff]" />
        <StatsCard title="Active shopkeepers" value={data.stats.activeShopkeepers} hint="Accounts currently available for invoicing" accent="bg-[#eef4f7]" />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.8fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Daily sales, last 30 days</CardTitle>
          </CardHeader>
          <CardContent>
            <SalesChart data={data.salesTrend} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Status mix</CardTitle>
          </CardHeader>
          <CardContent>
            <DuesChart data={data.statusCounts} />
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.8fr_1fr]">
        {data.recentInvoices.length > 0 ? (
          <RecentInvoices rows={data.recentInvoices} />
        ) : (
          <EmptyState title="No invoices yet" description="Create your first invoice to populate the dashboard." action={<Button asChild><Link href="/invoices/new">Create invoice</Link></Button>} />
        )}
        <TopShopkeepers rows={data.topShopkeepers} />
      </section>
    </div>
  );
}
