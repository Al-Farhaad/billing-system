import { Breadcrumb } from "@/components/layout/breadcrumb";
import { SettingsTabs } from "@/components/settings/settings-tabs";
import { PageHeader } from "@/components/shared/page-header";
import { getSettingsData } from "@/lib/data";

export default async function SettingsPage() {
  const data = await getSettingsData();

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Manage business profile, master data, and account controls." breadcrumb={<Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Settings" }]} />} />
      <SettingsTabs business={data.business} categories={data.categories} brands={data.brands} />
    </div>
  );
}
