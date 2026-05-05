import { ProductsPageClient } from "@/components/products/products-page-client";
import { getProductsPageData } from "@/lib/data";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const data = await getProductsPageData(params);

  return <ProductsPageClient params={params} rows={data.rows} brands={data.brands} categories={data.categories} />;
}
