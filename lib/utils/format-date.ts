import { format, parseISO } from "date-fns";

export function formatDate(value?: string | null, fallback = "—") {
  if (!value) {
    return fallback;
  }

  return format(parseISO(value), "dd MMM yyyy");
}
