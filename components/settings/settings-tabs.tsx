"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { deleteCurrentAccount, updatePassword } from "@/lib/actions/auth.actions";
import { deleteLookup, updateBusinessProfile, upsertLookup } from "@/lib/actions/settings.actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function SettingsTabs({
  business,
  categories,
  brands,
}: {
  business: {
    name: string;
    logo_url: string | null;
    address: string | null;
    city: string | null;
    phone: string | null;
    email: string | null;
    tax_id: string | null;
    invoice_prefix: string;
    next_invoice_number: number;
    currency: string;
    tagline: string | null;
  } | null;
  categories: { id: string; name: string }[];
  brands: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Tabs defaultValue="business">
      <TabsList>
        <TabsTrigger value="business">Business Profile</TabsTrigger>
        <TabsTrigger value="categories">Categories</TabsTrigger>
        <TabsTrigger value="brands">Brands</TabsTrigger>
        <TabsTrigger value="account">Account</TabsTrigger>
      </TabsList>
      <TabsContent value="business">
        <Card>
          <CardHeader><CardTitle>Business Profile</CardTitle></CardHeader>
          <CardContent>
            <form
              action={(formData) => {
                startTransition(async () => {
                  const result = await updateBusinessProfile({
                    name: String(formData.get("name") ?? ""),
                    logo_url: String(formData.get("logo_url") ?? ""),
                    address: String(formData.get("address") ?? ""),
                    city: String(formData.get("city") ?? ""),
                    phone: String(formData.get("phone") ?? ""),
                    email: String(formData.get("email") ?? ""),
                    tax_id: String(formData.get("tax_id") ?? ""),
                    invoice_prefix: String(formData.get("invoice_prefix") ?? "INV"),
                    next_invoice_number: Number(formData.get("next_invoice_number") ?? 1),
                    currency: String(formData.get("currency") ?? "INR"),
                    tagline: String(formData.get("tagline") ?? ""),
                  });
                  if (!result.success) {
                    toast.error(result.error);
                    return;
                  }
                  toast.success("Business profile updated.");
                  router.refresh();
                });
              }}
              className="grid gap-4 md:grid-cols-2"
            >
              <Input name="name" defaultValue={business?.name ?? ""} placeholder="Business name" />
              <Input name="logo_url" defaultValue={business?.logo_url ?? ""} placeholder="Logo URL" />
              <Input name="phone" defaultValue={business?.phone ?? ""} placeholder="Phone" />
              <Input name="email" defaultValue={business?.email ?? ""} placeholder="Email" />
              <Input name="tax_id" defaultValue={business?.tax_id ?? ""} placeholder="Tax ID" />
              <Input name="invoice_prefix" defaultValue={business?.invoice_prefix ?? "INV"} placeholder="Invoice Prefix" />
              <Input name="next_invoice_number" type="number" defaultValue={String(business?.next_invoice_number ?? 1)} placeholder="Next Invoice Number" />
              <Input name="currency" defaultValue={business?.currency ?? "INR"} placeholder="Currency" />
              <Input name="city" defaultValue={business?.city ?? ""} placeholder="City" />
              <Input name="tagline" defaultValue={business?.tagline ?? ""} placeholder="Tagline" />
              <Input className="md:col-span-2" name="address" defaultValue={business?.address ?? ""} placeholder="Address" />
              <Button disabled={pending}>Save Business Settings</Button>
            </form>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="categories">
        <Card>
          <CardHeader><CardTitle>Categories</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <form
              action={(formData) => {
                startTransition(async () => {
                  const name = String(formData.get("name") ?? "");
                  if (!name) return;
                  const result = await upsertLookup("categories", name);
                  if (!result.success) {
                    toast.error(result.error);
                    return;
                  }
                  toast.success("Category saved.");
                  router.refresh();
                });
              }}
              className="flex gap-3"
            >
              <Input name="name" placeholder="Add category" />
              <Button disabled={pending}>Add</Button>
            </form>
            {categories.map((category) => (
              <div key={category.id} className="flex items-center justify-between rounded-2xl border border-border px-4 py-3">
                <span>{category.name}</span>
                <Button variant="outline" size="sm" onClick={() => startTransition(async () => { await deleteLookup("categories", category.id); router.refresh(); })}>Delete</Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="brands">
        <Card>
          <CardHeader><CardTitle>Brands</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <form
              action={(formData) => {
                startTransition(async () => {
                  const name = String(formData.get("name") ?? "");
                  if (!name) return;
                  const result = await upsertLookup("brands", name);
                  if (!result.success) {
                    toast.error(result.error);
                    return;
                  }
                  toast.success("Brand saved.");
                  router.refresh();
                });
              }}
              className="flex gap-3"
            >
              <Input name="name" placeholder="Add brand" />
              <Button disabled={pending}>Add</Button>
            </form>
            {brands.map((brand) => (
              <div key={brand.id} className="flex items-center justify-between rounded-2xl border border-border px-4 py-3">
                <span>{brand.name}</span>
                <Button variant="outline" size="sm" onClick={() => startTransition(async () => { await deleteLookup("brands", brand.id); router.refresh(); })}>Delete</Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="account">
        <Card>
          <CardHeader><CardTitle>Account</CardTitle></CardHeader>
          <CardContent className="space-y-6">
            <form action={updatePassword} className="space-y-3">
              <Input name="password" type="password" placeholder="New password" required />
              <Button variant="outline">Change Password</Button>
            </form>
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
              <p className="text-sm text-red-700">This permanently removes the authenticated user account and associated access.</p>
              <form action={deleteCurrentAccount} className="mt-3">
                <Button variant="destructive">Delete Account</Button>
              </form>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
