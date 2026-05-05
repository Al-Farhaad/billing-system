"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { SalesTrendPoint } from "@/types/report.types";
import { formatCurrency } from "@/lib/utils/format-currency";

export function SalesChart({ data }: { data: SalesTrendPoint[] }) {
  return (
    <div className="h-[260px] sm:h-[320px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 12 }} minTickGap={24} />
          <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `Rs.${value / 1000}k`} tick={{ fill: "#64748b", fontSize: 12 }} width={44} />
          <Tooltip formatter={(value) => formatCurrency(typeof value === "number" ? value : Number(value ?? 0))} />
          <Bar dataKey="revenue" fill="#2563eb" radius={[10, 10, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
