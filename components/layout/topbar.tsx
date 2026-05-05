"use client";

import { useEffect, useRef } from "react";
import { Bell, Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Topbar({ title }: { title: string }) {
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
    <header className="glass-panel flex flex-col gap-3 rounded-[2rem] border border-white/70 px-4 py-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
      <div className="flex w-full max-w-md flex-1 items-center gap-3">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            key={`${pathname}-${query}`}
            defaultValue={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            className="pl-10"
            placeholder={`Search in ${title.toLowerCase()}`}
          />
        </div>
      </div>
      <div className="ml-auto flex items-center justify-end gap-3">
        <Button variant="outline" size="icon">
          <Bell className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
