import { signInWithPassword } from "@/lib/actions/auth.actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; redirectedFrom?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="grid w-full max-w-6xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="glass-panel hidden rounded-[2rem] border border-white/80 p-10 shadow-xl lg:flex lg:flex-col lg:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.25em] text-blue-600">Farhaad Dairy Distribution</p>
            <h1 className="mt-6 max-w-lg text-5xl font-semibold leading-tight text-slate-950">
              Production-grade billing and route distribution control.
            </h1>
            <p className="mt-4 max-w-lg text-base text-slate-600">
              Track invoices, dues, payments, and product movement from one clean operations dashboard.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["Revenue visibility", "Live monthly revenue, overdue dues, and payment movement."],
              ["Field-ready invoicing", "Fast invoice creation with item-level pricing and balances."],
              ["Retail relationship tracking", "Shopkeeper history, credit limits, and payment follow-up."],
            ].map(([title, copy]) => (
              <div key={title} className="rounded-3xl bg-white/80 p-5 shadow-sm">
                <h2 className="font-semibold text-slate-950">{title}</h2>
                <p className="mt-2 text-sm text-slate-500">{copy}</p>
              </div>
            ))}
          </div>
        </div>
        <Card className="glass-panel border-white/70 shadow-xl">
          <CardHeader className="pb-6">
            <CardTitle className="text-3xl">Welcome back</CardTitle>
            <CardDescription>Sign in to continue managing Farhaad’s invoice and distribution workflow.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={signInWithPassword} className="space-y-5">
              <input type="hidden" name="redirectTo" value={params.redirectedFrom ?? "/dashboard"} />
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" placeholder="farhaad@example.com" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" placeholder="••••••••" required />
              </div>
              {params.error ? <p className="text-sm text-red-600">{params.error}</p> : null}
              <Button className="w-full">Sign in</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
