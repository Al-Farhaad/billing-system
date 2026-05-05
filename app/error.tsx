"use client";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="glass-panel w-full max-w-lg rounded-3xl border border-border p-8 text-center shadow-xl">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">Something went wrong</p>
          <h1 className="mt-4 text-3xl font-semibold text-slate-950">We hit an unexpected issue.</h1>
          <p className="mt-3 text-sm text-slate-600">
            {error.message || "Please try the action again. If it keeps happening, refresh the page."}
          </p>
          <Button className="mt-6" onClick={reset}>
            Retry
          </Button>
        </div>
      </body>
    </html>
  );
}
