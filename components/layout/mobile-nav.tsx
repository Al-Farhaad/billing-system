"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BarChart2, CreditCard, FileText, LayoutDashboard, Menu, Package, Settings, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils/cn";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/shopkeepers", label: "Shopkeepers", icon: Users },
  { href: "/products", label: "Products", icon: Package },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/payments", label: "Payments", icon: CreditCard },
  { href: "/reports", label: "Reports", icon: BarChart2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function MobileNav({ businessName }: { businessName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const query = searchParams.get("q") ?? "";

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  function handleQueryChange(nextValue: string) {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());

      if (nextValue) {
        params.set("q", nextValue);
      } else {
        params.delete("q");
      }

      params.delete("page");
      const nextSearch = params.toString();
      const nextHref = nextSearch ? `${pathname}?${nextSearch}` : pathname;
      const currentHref = searchParams.toString() ? `${pathname}?${searchParams.toString()}` : pathname;

      if (nextHref !== currentHref) {
        router.replace(nextHref, { scroll: false });
      }
    }, 300);
  }

  return (
    <header className="glass-panel sticky top-3 z-40 rounded-[1.75rem] border border-white/70 px-4 py-3 shadow-sm lg:hidden">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-slate-950">{businessName}</p>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Open menu">
              <Menu className="h-4 w-4" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="overflow-y-auto">
            <div className="space-y-6 pt-10">
              <div className="space-y-2">
                <p className="text-lg font-semibold text-white">{businessName}</p>
                <p className="text-sm text-slate-400">Search and navigate the app.</p>
              </div>
              <div className="space-y-2">
                <label htmlFor="mobile-search" className="text-xs uppercase tracking-[0.2em] text-slate-500">Search</label>
                <Input
                  id="mobile-search"
                  key={`${pathname}-${query}`}
                  defaultValue={query}
                  onChange={(event) => handleQueryChange(event.target.value)}
                  placeholder="Search current page"
                  className="border-white/10 bg-slate-900 text-white placeholder:text-slate-500"
                />
              </div>
              <nav className="space-y-2">
                {items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

                  return (
                    <SheetClose asChild key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
                          active ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white",
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    </SheetClose>
                  );
                })}
              </nav>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
