import { Badge } from "@/components/ui/badge";

export function CategoryBadge({ name }: { name: string }) {
  return <Badge variant="blue">{name}</Badge>;
}
