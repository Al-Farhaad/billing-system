import type { ReactNode } from "react";

import { signOut } from "@/lib/actions/auth.actions";
import { getBusinessProfile, verifySession } from "@/lib/data";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const [{ user }, business] = await Promise.all([verifySession(), getBusinessProfile()]);

  return (
    <div className="min-h-screen p-3 sm:p-4 lg:p-5">
      <div className="mx-auto flex max-w-[1600px] gap-3 lg:gap-4">
        <Sidebar businessName={business?.name ?? "Farhaad"} userEmail={user.email} logoUrl={business?.logo_url} logoutAction={signOut} />
        <div className="flex min-h-[calc(100vh-1.5rem)] min-w-0 flex-1 flex-col gap-4 pb-24 lg:min-h-[calc(100vh-2rem)] lg:pb-0">
          <MobileNav businessName={business?.name ?? "Farhaad"} />
          <div className="hidden lg:block">
            <Topbar title="records" />
          </div>
          <main className="flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
