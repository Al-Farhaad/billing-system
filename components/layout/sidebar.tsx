"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart2, CreditCard, FileText, LayoutDashboard, LogOut, Menu, Package, Settings, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { initializeSidebarState, useSidebarState } from "@/lib/hooks/use-sidebar-state";

const navigationItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/shopkeepers", label: "Shopkeepers", icon: Users },
  { href: "/products", label: "Products", icon: Package },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/payments", label: "Payments", icon: CreditCard },
  { href: "/reports", label: "Reports", icon: BarChart2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({
  businessName,
  userEmail,
  logoUrl,
  logoutAction,
}: {
  businessName: string;
  userEmail?: string;
  logoUrl?: string | null;
  logoutAction: () => Promise<void>;
}) {
  const pathname = usePathname();
  const { isCollapsed, setCollapsed, toggle } = useSidebarState();

  React.useEffect(() => {
    setCollapsed(initializeSidebarState());
  }, [setCollapsed]);

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-5">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300">
            {logoUrl ? (
              <Image src={logoUrl} alt={businessName} width={40} height={40} className="rounded-2xl object-cover" />
            ) : (
              <span className="font-semibold">F</span>
            )}
          </div>
          {!isCollapsed ? (
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-white">{businessName}</p>
              <p className="truncate text-xs text-slate-400">{userEmail}</p>
            </div>
          ) : null}
        </div>
        <Button variant="ghost" size="icon" className="hidden text-slate-300 hover:bg-white/10 hover:text-white lg:inline-flex" onClick={toggle}>
          <Menu className="h-4 w-4" />
        </Button>
      </div>
      <div className="px-3 pb-4">
        <p className={cn("px-3 pb-2 text-xs uppercase tracking-[0.25em] text-slate-500", isCollapsed && "sr-only")}>Navigation</p>
        <nav className="space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition",
                  isActive ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!isCollapsed ? <span>{item.label}</span> : null}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="mt-auto p-3">
        <form action={logoutAction}>
          <Button variant="ghost" className="w-full justify-start rounded-2xl text-slate-300 hover:bg-white/10 hover:text-white">
            <LogOut className="h-4 w-4" />
            {!isCollapsed ? <span>Logout</span> : null}
          </Button>
        </form>
      </div>
    </div>
  );

  return (
    <aside className={cn("hidden h-[calc(100vh-2rem)] rounded-[2rem] bg-slate-950 shadow-2xl lg:block", isCollapsed ? "w-24" : "w-72")}>
      {navContent}
    </aside>
  );
}
