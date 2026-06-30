"use client";

import { useState } from "react";
import { useApp } from "../providers";
import { formatCurrency } from "@/lib/utils";

export function BarChart({
  data,
  height = 240,
  from = "#6366f1",
  to = "#8b5cf6",
}: {
  data: { label: string; value: number }[];
  height?: number;
  from?: string;
  to?: string;
}) {
  const { settings } = useApp();
  const [hover, setHover] = useState<number | null>(null);

  const max = Math.max(...data.map((d) => d.value), 1) * 1.15;

  return (
    <div className="w-full">
      <div className="flex items-end gap-2 sm:gap-3" style={{ height }}>
        {data.map((d, i) => {
          const h = (d.value / max) * 100;
          const active = hover === i;
          return (
            <div
              key={i}
              className="group relative flex flex-1 flex-col items-center justify-end"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{ height: "100%" }}
            >
              {active && (
                <div className="absolute -top-2 z-10 -translate-y-full whitespace-nowrap rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold shadow-card">
                  {formatCurrency(d.value, settings.currency)}
                </div>
              )}
              <div
                className="w-full max-w-[2.75rem] rounded-t-xl transition-all duration-300"
                style={{
                  height: `${h}%`,
                  background: `linear-gradient(to top, ${from}, ${to})`,
                  opacity: hover === null || active ? 1 : 0.45,
                  boxShadow: active ? `0 8px 20px -6px ${from}` : "none",
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex gap-2 sm:gap-3">
        {data.map((d, i) => (
          <span
            key={i}
            className="flex-1 text-center text-[0.7rem] font-medium text-muted"
          >
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}
