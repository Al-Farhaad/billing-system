import { notFound } from "next/navigation";

import { Breadcrumb } from "@/components/layout/breadcrumb";
import { ShopkeeperForm } from "@/components/shopkeepers/shopkeeper-form";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { getShopkeeperDetail } from "@/lib/data";

export default async function EditShopkeeperPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getShopkeeperDetail(id);
  if (!data) notFound();

  return (
    <div className="space-y-6">
      <PageHeader title="Edit Shopkeeper" breadcrumb={<Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Shopkeepers", href: "/shopkeepers" }, { label: data.shopkeeper.name }]} />} />
      <Card><CardContent className="p-6"><ShopkeeperForm defaultValues={{ ...data.shopkeeper, credit_limit: Number(data.shopkeeper.credit_limit) }} /></CardContent></Card>
    </div>
  );
}
