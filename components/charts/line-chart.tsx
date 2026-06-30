"use client";

import { useId, useState } from "react";
import { useApp } from "../providers";
import { formatCurrency } from "@/lib/utils";

interface Series {
  name: string;
  color: string;
  data: { label: string; value: number }[];
}

export function LineChart({
  series,
  height = 260,
}: {
  series: Series[];
  height?: number;
}) {
  const { settings } = useApp();
  const gid = useId().replace(/:/g, "");
  const [hover, setHover] = useState<number | null>(null);

  const W = 720;
  const H = height;
  const padX = 16;
  const padTop = 20;
  const padBottom = 14;

  const labels = series[0]?.data.map((d) => d.label) ?? [];
  const n = labels.length;
  const allValues = series.flatMap((s) => s.data.map((d) => d.value));
  const max = Math.max(...allValues, 1) * 1.15;
  const min = 0;

  const x = (i: number) =>
    padX + (i * (W - padX * 2)) / Math.max(n - 1, 1);
  const y = (v: number) =>
    padTop + (1 - (v - min) / (max - min)) * (H - padTop - padBottom);

  const linePath = (data: { value: number }[]) =>
    data
      .map((d, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(d.value)}`)
      .join(" ");

  const areaPath = (data: { value: number }[]) =>
    `${linePath(data)} L ${x(n - 1)} ${H - padBottom} L ${x(0)} ${
      H - padBottom
    } Z`;

  const gridLines = 4;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        style={{ height }}
        preserveAspectRatio="none"
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          {series.map((s, si) => (
            <linearGradient
              key={si}
              id={`${gid}-fill-${si}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor={s.color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>

        {/* grid */}
        {Array.from({ length: gridLines + 1 }).map((_, i) => {
          const gy = padTop + (i * (H - padTop - padBottom)) / gridLines;
          return (
            <line
              key={i}
              x1={padX}
              x2={W - padX}
              y1={gy}
              y2={gy}
              stroke="currentColor"
              className="text-border"
              strokeDasharray="4 6"
            />
          );
        })}

        {/* areas + lines */}
        {series.map((s, si) => (
          <g key={si}>
            <path d={areaPath(s.data)} fill={`url(#${gid}-fill-${si})`} />
            <path
              d={linePath(s.data)}
              fill="none"
              stroke={s.color}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ))}

        {/* hover guide + points */}
        {hover !== null && (
          <line
            x1={x(hover)}
            x2={x(hover)}
            y1={padTop}
            y2={H - padBottom}
            stroke="currentColor"
            className="text-border-strong"
          />
        )}
        {series.map((s, si) =>
          s.data.map((d, i) =>
            hover === i ? (
              <circle
                key={`${si}-${i}`}
                cx={x(i)}
                cy={y(d.value)}
                r={5}
                fill={s.color}
                stroke="var(--surface)"
                strokeWidth={2.5}
              />
            ) : null
          )
        )}

        {/* hover hit areas */}
        {labels.map((_, i) => (
          <rect
            key={i}
            x={x(i) - (W - padX * 2) / Math.max(n - 1, 1) / 2}
            y={0}
            width={(W - padX * 2) / Math.max(n - 1, 1)}
            height={H}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
          />
        ))}
      </svg>

      {/* x labels (HTML, avoids SVG text distortion) */}
      <div className="flex justify-between px-2 text-[0.7rem] text-muted">
        {labels.map((l, i) => (
          <span key={i}>{l}</span>
        ))}
      </div>

      {/* tooltip */}
      {hover !== null && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs shadow-card"
          style={{
            left: `${(x(hover) / W) * 100}%`,
            top: 4,
          }}
        >
          <p className="font-semibold">{labels[hover]}</p>
          {series.map((s, si) => (
            <p key={si} className="mt-0.5 flex items-center gap-1.5 text-muted">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: s.color }}
              />
              {s.name}:{" "}
              <span className="font-semibold text-foreground">
                {formatCurrency(s.data[hover].value, settings.currency)}
              </span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
