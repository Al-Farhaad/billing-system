"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import type { StatusBreakdownPoint } from "@/types/report.types";

const colors: Record<string, string> = {
  draft: "#94a3b8",
  sent: "#2563eb",
  paid: "#16a34a",
  partial: "#d97706",
  overdue: "#dc2626",
};

export function DuesChart({ data }: { data: StatusBreakdownPoint[] }) {
  return (
    <div className="h-[260px] sm:h-[320px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} innerRadius="52%" outerRadius="78%" dataKey="value" nameKey="status" paddingAngle={4}>
            {data.map((item) => (
              <Cell key={item.status} fill={colors[item.status] ?? "#94a3b8"} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
