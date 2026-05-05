import Link from "next/link";

import { Breadcrumb } from "@/components/layout/breadcrumb";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { RouteDialog } from "@/components/shared/route-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ShopkeeperTable } from "@/components/shopkeepers/shopkeeper-table";
import { ShopkeeperForm } from "@/components/shopkeepers/shopkeeper-form";
import { getShopkeeperDetail, getShopkeepersPageData } from "@/lib/data";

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
  return search ? `/shopkeepers?${search}` : "/shopkeepers";
}

export default async function ShopkeepersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const data = await getShopkeepersPageData(params);
  const editId = getSingleParam(params.edit);
  const createModalOpen = getSingleParam(params.modal) === "new";
  const editModalOpen = Boolean(editId);
  const baseHref = getBaseHref(params);
  const detail = editId ? await getShopkeeperDetail(editId) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shopkeepers"
        description="Manage retailer accounts, territory, and outstanding credit."
        breadcrumb={<Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Shopkeepers" }]} />}
        action={<Button asChild><Link href={`${baseHref}${baseHref.includes("?") ? "&" : "?"}modal=new`}>Add Shopkeeper</Link></Button>}
      />
      <Card>
        <CardContent className="p-4">
          <form className="grid gap-3 md:grid-cols-4">
            <Input name="q" defaultValue={typeof params.q === "string" ? params.q : ""} placeholder="Search name or shop" />
            <Input name="area" defaultValue={typeof params.area === "string" ? params.area : ""} placeholder="Filter by area" />
            <select name="status" defaultValue={typeof params.status === "string" ? params.status : ""} className="h-11 rounded-2xl border border-input bg-white px-4 text-sm">
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <Button type="submit" variant="outline">Apply Filters</Button>
          </form>
        </CardContent>
      </Card>
      {data.rows.length > 0 ? (
        <ShopkeeperTable data={data.rows} editBaseHref={baseHref} />
      ) : (
        <EmptyState
          title="No shopkeepers found"
          description="Adjust filters or create a new shopkeeper to get started."
          action={<Button asChild><Link href={`${baseHref}${baseHref.includes("?") ? "&" : "?"}modal=new`}>Create Shopkeeper</Link></Button>}
        />
      )}
      {createModalOpen ? (
        <RouteDialog
          open
          closeHref={baseHref}
          title="Add Shopkeeper"
          description="Create a new retailer profile without leaving the list."
          className="max-h-[90vh] max-w-3xl overflow-y-auto"
        >
          <ShopkeeperForm
            defaultValues={{ name: "", shop_name: "", phone: "", address: "", area: "", credit_limit: 0, is_active: true }}
            submitLabel="Create Shopkeeper"
            redirectTo={baseHref}
            cancelHref={baseHref}
          />
        </RouteDialog>
      ) : null}
      {editModalOpen && detail ? (
        <RouteDialog
          open
          closeHref={baseHref}
          title={`Edit ${detail.shopkeeper.name}`}
          description="Update retailer information in-place."
          className="max-h-[90vh] max-w-3xl overflow-y-auto"
        >
          <ShopkeeperForm
            defaultValues={{ ...detail.shopkeeper, credit_limit: Number(detail.shopkeeper.credit_limit) }}
            submitLabel="Update Shopkeeper"
            redirectTo={baseHref}
            cancelHref={baseHref}
          />
        </RouteDialog>
      ) : null}
    </div>
  );
}
