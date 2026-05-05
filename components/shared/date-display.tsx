import { formatDate } from "@/lib/utils/format-date";

export function DateDisplay({ value, className }: { value?: string | null; className?: string }) {
  return <span className={className}>{formatDate(value)}</span>;
}
