"use client";

import { useState } from "react";

import { Breadcrumb } from "@/components/layout/breadcrumb";
import { ProductForm } from "@/components/products/product-form";
import { ProductTable } from "@/components/products/product-table";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { ProductInput } from "@/lib/validations/product.schema";
import type { ProductTableRow } from "@/types/product.types";

function toProductDefaults(product?: ProductTableRow): ProductInput {
  if (!product) {
    return {
      name: "",
      price_per_unit: 0,
      unit: "1L",
      is_active: true,
      brand_id: "",
      category_id: "",
      new_brand_name: "",
      new_category_name: "",
    };
  }

  return {
    id: product.id,
    name: product.name,
    price_per_unit: Number(product.price_per_unit),
    unit: product.unit,
    is_active: product.is_active,
    brand_id: product.brand_id ?? "",
    category_id: product.category_id ?? "",
    new_brand_name: "",
    new_category_name: "",
  };
}

export function ProductsPageClient({
  params,
  rows,
  brands,
  categories,
}: {
  params: Record<string, string | string[] | undefined>;
  rows: ProductTableRow[];
  brands: { id: string; name: string }[];
  categories: { id: string; name: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductTableRow | null>(null);

  const openCreateDialog = () => {
    setEditingProduct(null);
    setOpen(true);
  };

  const openEditDialog = (product: ProductTableRow) => {
    setEditingProduct(product);
    setOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Maintain product masters, pricing, and catalog availability."
        breadcrumb={<Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Products" }]} />}
        action={<Button onClick={openCreateDialog}>Add Product</Button>}
      />
      <Card>
        <CardContent className="p-4">
          <form className="grid gap-3 md:grid-cols-4">
            <Input name="q" defaultValue={typeof params.q === "string" ? params.q : ""} placeholder="Search product" />
            <select name="brand" defaultValue={typeof params.brand === "string" ? params.brand : ""} className="h-11 rounded-2xl border border-input bg-white px-4 text-sm">
              <option value="">All brands</option>
              {brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
            </select>
            <select name="category" defaultValue={typeof params.category === "string" ? params.category : ""} className="h-11 rounded-2xl border border-input bg-white px-4 text-sm">
              <option value="">All categories</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
            <Button type="submit" variant="outline">Apply Filters</Button>
          </form>
        </CardContent>
      </Card>
      {rows.length > 0 ? (
        <ProductTable data={rows} onEdit={openEditDialog} />
      ) : (
        <EmptyState
          title="No products found"
          description="Create products and they'll appear here for invoice selection."
          action={<Button onClick={openCreateDialog}>Create Product</Button>}
        />
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{editingProduct ? "Edit Product" : "Add Product"}</DialogTitle>
            <DialogDescription>
              {editingProduct ? "Update pricing, lookups, and availability without leaving the page." : "Create a new catalog item and make it available for invoices."}
            </DialogDescription>
          </DialogHeader>
          <ProductForm
            defaultValues={toProductDefaults(editingProduct ?? undefined)}
            brands={brands}
            categories={categories}
            submitLabel={editingProduct ? "Update Product" : "Save Product"}
            onCancel={() => setOpen(false)}
            onSuccess={() => {
              setOpen(false);
              setEditingProduct(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
