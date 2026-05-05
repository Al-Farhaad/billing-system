import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

export function StatsCard({
  title,
  value,
  hint,
  accent,
  icon,
}: {
  title: string;
  value: ReactNode;
  hint: string;
  accent: string;
  icon?: ReactNode;
}) {
  return (
    <Card className={`overflow-hidden border-0 shadow-sm ${accent}`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-slate-600">{title}</p>
            <div className="mt-4 text-3xl font-semibold text-slate-950">{value}</div>
          </div>
          <div className="rounded-2xl bg-white/70 p-3 text-slate-600 shadow-sm">
            {icon ?? <ArrowUpRight className="h-4 w-4" />}
          </div>
        </div>
        <p className="mt-4 text-sm text-slate-500">{hint}</p>
      </CardContent>
    </Card>
  );
}
