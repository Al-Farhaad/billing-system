import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencyDisplay } from "@/components/shared/currency-display";

export function TopShopkeepers({
  rows,
}: {
  rows: { id: string; name: string; total: number }[];
}) {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>Top shopkeepers</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.map((row, index) => (
          <div key={row.id} className="flex items-center justify-between gap-3 rounded-2xl border border-border px-4 py-3">
            <div className="min-w-0">
              <p className="font-medium text-slate-950">{row.name}</p>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Rank #{index + 1}</p>
            </div>
            <CurrencyDisplay value={row.total} className="font-semibold text-slate-950" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
