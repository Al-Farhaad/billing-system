"use client";

import { exportCsv } from "@/lib/utils/export-csv";
import { Button } from "@/components/ui/button";

export function ExportButton({ filename, rows }: { filename: string; rows: object[] }) {
  return <Button variant="outline" onClick={() => exportCsv({ filename, rows: rows as Record<string, string | number | null | undefined>[] })}>Export CSV</Button>;
}
