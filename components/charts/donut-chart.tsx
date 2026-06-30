"use client";

import { useState } from "react";
import { useApp } from "../providers";
import { formatCurrency } from "@/lib/utils";

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export function DonutChart({
  data,
  size = 200,
  thickness = 26,
}: {
  data: DonutSlice[];
  size?: number;
  thickness?: number;
}) {
  const { settings } = useApp();
  const [hover, setHover] = useState<number | null>(null);

  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const center = size / 2;

  let offset = 0;
  const segments = data.map((d) => {
    const fraction = d.value / total;
    const seg = { ...d, fraction, dash: fraction * c, offset };
    offset += fraction * c;
    return seg;
  });

  const activeSlice = hover !== null ? data[hover] : null;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-8">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
        >
          {segments.map((s, i) => (
            <circle
              key={i}
              cx={center}
              cy={center}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={thickness}
              strokeDasharray={`${s.dash} ${c - s.dash}`}
              strokeDashoffset={-s.offset}
              strokeLinecap="butt"
              className="cursor-pointer transition-all duration-300"
              style={{
                opacity: hover === null || hover === i ? 1 : 0.35,
                transformOrigin: "center",
                transform: hover === i ? "scale(1.03)" : "scale(1)",
              }}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-muted">
            {activeSlice ? activeSlice.label : "Total"}
          </span>
          <span className="text-xl font-bold">
            {formatCurrency(
              activeSlice ? activeSlice.value : total,
              settings.currency
            )}
          </span>
          {activeSlice && (
            <span className="text-xs font-medium text-muted">
              {((activeSlice.value / total) * 100).toFixed(1)}%
            </span>
          )}
        </div>
      </div>

      {/* legend */}
      <div className="grid w-full grid-cols-1 gap-2 sm:flex-1">
        {data.map((d, i) => (
          <div
            key={i}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            className="flex items-center justify-between gap-3 rounded-xl px-2 py-1.5 transition hover:bg-border/40"
          >
            <div className="flex items-center gap-2.5">
              <span
                className="h-3 w-3 rounded-full"
                style={{ background: d.color }}
              />
              <span className="text-sm text-muted">{d.label}</span>
            </div>
            <span className="text-sm font-semibold">
              {((d.value / total) * 100).toFixed(0)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
