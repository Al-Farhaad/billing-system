"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { units } from "@/lib/constants/units";
import { upsertProduct } from "@/lib/actions/product.actions";
import type { ProductInput } from "@/lib/validations/product.schema";

export function ProductForm({
  defaultValues,
  brands,
  categories,
  onSuccess,
  onCancel,
  submitLabel = "Save Product",
}: {
  defaultValues: ProductInput;
  brands: { id: string; name: string }[];
  categories: { id: string; name: string }[];
  onSuccess?: () => void;
  onCancel?: () => void;
  submitLabel?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const { control, register, handleSubmit, setValue, formState: { errors } } = useForm<ProductInput>({
    defaultValues,
  });

  const isActive = useWatch({ control, name: "is_active" });

  return (
    <form
      onSubmit={handleSubmit((values) => {
        startTransition(async () => {
          const result = await upsertProduct(values);
          if (!result.success) {
            toast.error(result.error);
            return;
          }
          toast.success("Product saved.");
          onSuccess?.();
          if (!onSuccess) {
            router.push("/products");
          }
          router.refresh();
        });
      })}
      className="space-y-5"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" {...register("name")} />
          {errors.name ? <p className="text-sm text-red-600">{errors.name.message}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="price_per_unit">Price per Unit</Label>
          <Input id="price_per_unit" type="number" step="0.01" {...register("price_per_unit")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="brand_id">Brand</Label>
          <Select id="brand_id" {...register("brand_id")} defaultValue={defaultValues.brand_id ?? ""}>
            <option value="">Select a brand</option>
            {brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="category_id">Category</Label>
          <Select id="category_id" {...register("category_id")} defaultValue={defaultValues.category_id ?? ""}>
            <option value="">Select a category</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="new_brand_name">Quick Add Brand</Label>
          <Input id="new_brand_name" placeholder="Create a new brand" {...register("new_brand_name")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="new_category_name">Quick Add Category</Label>
          <Input id="new_category_name" placeholder="Create a new category" {...register("new_category_name")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="unit">Unit</Label>
          <Select id="unit" {...register("unit")} defaultValue={defaultValues.unit}>
            {units.map((unit) => <option key={unit} value={unit}>{unit}</option>)}
          </Select>
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-border bg-slate-50 px-4 py-3">
          <div>
            <p className="font-medium text-slate-950">Active</p>
            <p className="text-sm text-slate-500">Inactive products stay in historical invoices.</p>
          </div>
          <Switch checked={isActive} onCheckedChange={(value) => setValue("is_active", value)} />
        </div>
      </div>
      <div className="flex gap-3">
        <Button disabled={pending}>{pending ? "Saving..." : submitLabel}</Button>
        <Button type="button" variant="outline" onClick={() => (onCancel ? onCancel() : router.back())}>Cancel</Button>
      </div>
    </form>
  );
}
