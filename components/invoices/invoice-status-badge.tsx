import { invoiceStatuses } from "@/lib/constants/invoice-statuses";
import { Badge } from "@/components/ui/badge";

export function InvoiceStatusBadge({ status }: { status: string }) {
  const current = invoiceStatuses.find((item) => item.value === status) ?? invoiceStatuses[0];

  return (
    <Badge variant={current.color as "slate" | "blue" | "green" | "amber" | "red"}>
      <span className="h-2 w-2 rounded-full bg-current" />
      {current.label}
    </Badge>
  );
}
