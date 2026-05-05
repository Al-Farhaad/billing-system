import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="glass-panel w-full max-w-lg rounded-3xl border border-border p-8 text-center shadow-xl">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">404</p>
        <h1 className="mt-4 text-3xl font-semibold text-slate-950">The page you’re looking for doesn’t exist.</h1>
        <p className="mt-3 text-sm text-slate-600">
          The record may have been deleted, or the link may be out of date.
        </p>
        <Button asChild className="mt-6">
          <Link href="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
