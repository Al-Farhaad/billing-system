"use client";

import { useMemo } from "react";

import { formatCurrency } from "@/lib/utils/format-currency";

export function useLocalCurrency(currency = "INR") {
  return useMemo(
    () => ({
      format: (value: number | string) => formatCurrency(value, currency),
      currency,
    }),
    [currency],
  );
}
