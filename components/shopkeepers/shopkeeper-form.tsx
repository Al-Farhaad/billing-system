"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { upsertShopkeeper } from "@/lib/actions/shopkeeper.actions";
import type { ShopkeeperInput } from "@/lib/validations/shopkeeper.schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export function ShopkeeperForm({
  defaultValues,
  onSuccess,
  onCancel,
  redirectTo,
  cancelHref,
  submitLabel = "Save Shopkeeper",
}: {
  defaultValues: ShopkeeperInput;
  onSuccess?: (id: string) => void;
  onCancel?: () => void;
  redirectTo?: string;
  cancelHref?: string;
  submitLabel?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ShopkeeperInput>({
    defaultValues,
  });

  const isActive = useWatch({ control, name: "is_active" });

  return (
    <form
      onSubmit={handleSubmit((values) => {
        startTransition(async () => {
          const result = await upsertShopkeeper(values);
          if (!result.success) {
            toast.error(result.error);
            return;
          }

          toast.success("Shopkeeper saved.");
          if (result.data?.id) {
            onSuccess?.(result.data.id);
          }
          if (redirectTo) {
            router.push(redirectTo);
          } else if (!onSuccess) {
            router.push("/shopkeepers");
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
          <Label htmlFor="shop_name">Shop Name</Label>
          <Input id="shop_name" {...register("shop_name")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" {...register("phone")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="area">Area</Label>
          <Input id="area" {...register("area")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="credit_limit">Credit Limit</Label>
          <Input id="credit_limit" type="number" step="0.01" {...register("credit_limit")} />
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-border bg-slate-50 px-4 py-3">
          <div>
            <p className="font-medium text-slate-950">Active</p>
            <p className="text-sm text-slate-500">Inactive shopkeepers stay in history but are hidden from new invoices.</p>
          </div>
          <Switch checked={isActive} onCheckedChange={(value) => setValue("is_active", value)} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Textarea id="address" {...register("address")} />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button disabled={pending}>{pending ? "Saving..." : submitLabel}</Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            if (onCancel) {
              onCancel();
              return;
            }
            if (cancelHref) {
              router.push(cancelHref);
              return;
            }
            router.back();
          }}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
