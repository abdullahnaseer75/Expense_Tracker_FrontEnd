import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  change,
  icon: Icon,
  gradient,
  invertTrend = false,
}: {
  label: string;
  value: string;
  change: number;
  icon: LucideIcon;
  gradient: string;
  /** when true, a positive change is shown as bad (e.g. more spending) */
  invertTrend?: boolean;
}) {
  const up = change >= 0;
  const positive = invertTrend ? !up : up;

  return (
    <div className="card-surface group relative overflow-hidden rounded-3xl p-5 transition-all hover:-translate-y-0.5 hover:shadow-card">
      {/* soft gradient wash */}
      <div
        className={cn(
          "pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-20 blur-2xl transition-opacity group-hover:opacity-40",
          gradient
        )}
      />

      <div className="relative flex items-start justify-between">
        <div
          className={cn(
            "grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-lg",
            gradient
          )}
        >
          <Icon className="h-6 w-6" />
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-0.5 rounded-full px-2 py-1 text-xs font-semibold",
            positive
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
          )}
        >
          {up ? (
            <ArrowUpRight className="h-3.5 w-3.5" />
          ) : (
            <ArrowDownRight className="h-3.5 w-3.5" />
          )}
          {Math.abs(change)}%
        </span>
      </div>

      <p className="relative mt-5 text-sm font-medium text-muted">{label}</p>
      <p className="relative mt-1 text-2xl font-bold tracking-tight">{value}</p>
    </div>
  );
}
