"use client";

import { useCallback, useEffect, useState } from "react";
import { TrendingUp, TrendingDown, Award } from "lucide-react";
import { PageHeader, Card } from "@/components/ui/primitives";
import { LineChart } from "@/components/charts/line-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import { Icon } from "@/components/icon";
import { LoadingState, ErrorState } from "@/components/ui/async-state";
import { useApp } from "@/components/providers";
import { api } from "@/lib/api";
import { fetchMonthlyTotals } from "@/lib/chart-data";
import { getCategoryMeta } from "@/lib/category-meta";
import {
  formatCurrency,
  getErrorMessage,
  spendingFromSummary,
  type CategorySpend,
} from "@/lib/utils";

export default function AnalyticsPage() {
  const { settings } = useApp();
  const [byCategory, setByCategory] = useState<CategorySpend[]>([]);
  const [thisYearData, setThisYearData] = useState<
    { month: string; amount: number }[]
  >([]);
  const [lastYearData, setLastYearData] = useState<
    { month: string; amount: number }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const year = new Date().getFullYear();
  const prevYear = year - 1;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [catSum, current, previous] = await Promise.all([
        api.getCategorySummary(),
        fetchMonthlyTotals(year),
        fetchMonthlyTotals(prevYear),
      ]);
      setByCategory(
        spendingFromSummary(catSum.categories, catSum.grand_total)
      );
      setThisYearData(current);
      setLastYearData(previous);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [year, prevYear]);

  useEffect(() => {
    load();
  }, [load]);

  const thisYear = thisYearData.reduce((s, m) => s + m.amount, 0);
  const lastYear = lastYearData.reduce((s, m) => s + m.amount, 0);
  const yoy = lastYear > 0 ? ((thisYear - lastYear) / lastYear) * 100 : 0;

  const donutData = byCategory
    .filter((c) => c.total > 0)
    .slice(0, 6)
    .map((c) => ({
      label: c.category.name,
      value: c.total,
      color: c.category.color,
    }));

  if (loading) return <LoadingState label="Loading analytics…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        subtitle="Deep insights into your spending behavior."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-muted">This Year ({year})</p>
          <p className="mt-1 text-2xl font-bold">
            {formatCurrency(thisYear, settings.currency)}
          </p>
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-rose-500">
            <TrendingUp className="h-3.5 w-3.5" />
            {yoy >= 0 ? "+" : ""}
            {yoy.toFixed(1)}% vs last year
          </p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Last Year ({prevYear})</p>
          <p className="mt-1 text-2xl font-bold">
            {formatCurrency(lastYear, settings.currency)}
          </p>
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-muted">
            <TrendingDown className="h-3.5 w-3.5" />
            Baseline period
          </p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Monthly Average</p>
          <p className="mt-1 text-2xl font-bold">
            {formatCurrency(thisYear / 12, settings.currency)}
          </p>
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-500">
            <Award className="h-3.5 w-3.5" />
            {year} average
          </p>
        </Card>
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold">Monthly Comparison</h3>
            <p className="text-sm text-muted">This year vs last year</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#6366f1]" /> {year}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#94a3b8]" />{" "}
              {prevYear}
            </span>
          </div>
        </div>
        <LineChart
          height={300}
          series={[
            {
              name: String(year),
              color: "#6366f1",
              data: thisYearData.map((m) => ({
                label: m.month,
                value: m.amount,
              })),
            },
            {
              name: String(prevYear),
              color: "#94a3b8",
              data: lastYearData.map((m) => ({
                label: m.month,
                value: m.amount,
              })),
            },
          ]}
        />
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <div className="mb-4">
            <h3 className="font-semibold">Spending by Category</h3>
            <p className="text-sm text-muted">Where your money goes</p>
          </div>
          {donutData.length > 0 ? (
            <DonutChart data={donutData} />
          ) : (
            <p className="py-8 text-center text-sm text-muted">
              No category data yet.
            </p>
          )}
        </Card>

        <Card>
          <div className="mb-5">
            <h3 className="font-semibold">Top Spending Categories</h3>
            <p className="text-sm text-muted">Ranked by total amount</p>
          </div>
          <div className="space-y-4">
            {byCategory.slice(0, 6).map((c, i) => (
              <div key={c.category.name}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <span className="w-4 text-xs text-muted-2">{i + 1}</span>
                    <span
                      className="grid h-7 w-7 place-items-center rounded-lg text-white"
                      style={{ background: c.category.color }}
                    >
                      <Icon name={c.category.icon} className="h-3.5 w-3.5" />
                    </span>
                    {c.category.name}
                  </span>
                  <span className="font-semibold">
                    {formatCurrency(c.total, settings.currency)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-border/60">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${c.share}%`,
                      background: c.category.color,
                    }}
                  />
                </div>
              </div>
            ))}
            {byCategory.length === 0 && (
              <p className="text-center text-sm text-muted">
                No spending data yet.
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
