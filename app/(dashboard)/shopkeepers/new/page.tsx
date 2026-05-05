import { Breadcrumb } from "@/components/layout/breadcrumb";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { ShopkeeperForm } from "@/components/shopkeepers/shopkeeper-form";

export default function NewShopkeeperPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="New Shopkeeper" breadcrumb={<Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Shopkeepers", href: "/shopkeepers" }, { label: "New" }]} />} />
      <Card><CardContent className="p-6"><ShopkeeperForm defaultValues={{ name: "", shop_name: "", phone: "", address: "", area: "", credit_limit: 0, is_active: true }} /></CardContent></Card>
    </div>
  );
}
