import { formatCurrency } from "@/lib/utils/format-currency";

export function CurrencyDisplay({
  value,
  currency = "INR",
  className,
}: {
  value: number | string;
  currency?: string;
  className?: string;
}) {
  return <span className={className}>{formatCurrency(value, currency)}</span>;
}
