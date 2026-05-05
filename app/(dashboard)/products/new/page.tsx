import { Breadcrumb } from "@/components/layout/breadcrumb";
import { ProductForm } from "@/components/products/product-form";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { getRouteLookups } from "@/lib/data";

export default async function NewProductPage() {
  const lookups = await getRouteLookups();

  return (
    <div className="space-y-6">
      <PageHeader title="New Product" breadcrumb={<Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Products", href: "/products" }, { label: "New" }]} />} />
      <Card><CardContent className="p-6"><ProductForm defaultValues={{ name: "", price_per_unit: 0, unit: "1L", is_active: true, brand_id: "", category_id: "", new_brand_name: "", new_category_name: "" }} brands={lookups.brands} categories={lookups.categories} /></CardContent></Card>
    </div>
  );
}
