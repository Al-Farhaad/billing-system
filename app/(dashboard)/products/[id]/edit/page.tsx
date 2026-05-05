import { notFound } from "next/navigation";

import { Breadcrumb } from "@/components/layout/breadcrumb";
import { ProductForm } from "@/components/products/product-form";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { getProductsPageData } from "@/lib/data";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getProductsPageData({});
  const product = data.rows.find((row) => row.id === id);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <PageHeader title="Edit Product" breadcrumb={<Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Products", href: "/products" }, { label: product.name }]} />} />
      <Card><CardContent className="p-6"><ProductForm defaultValues={{ ...product, price_per_unit: Number(product.price_per_unit), brand_id: data.brands.find((brand) => brand.name === product.brand_name)?.id, category_id: data.categories.find((category) => category.name === product.category_name)?.id, new_brand_name: "", new_category_name: "" }} brands={data.brands} categories={data.categories} /></CardContent></Card>
    </div>
  );
}
