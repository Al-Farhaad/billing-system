import { Card, CardContent } from "@/components/ui/card";
import { CurrencyDisplay } from "@/components/shared/currency-display";

export function ShopkeeperCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-sm text-slate-500">{label}</p>
        <div className="mt-3 text-2xl font-semibold text-slate-950">
          {typeof value === "number" ? <CurrencyDisplay value={value} /> : value}
        </div>
      </CardContent>
    </Card>
  );
}
