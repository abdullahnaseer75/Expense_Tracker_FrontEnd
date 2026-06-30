"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Wallet,
  CalendarDays,
  TrendingUp,
  ArrowRightLeft,
  Plus,
} from "lucide-react";
import { PageHeader, Card } from "@/components/ui/primitives";
import { StatCard } from "@/components/ui/stat-card";
import { LineChart } from "@/components/charts/line-chart";
import { BarChart } from "@/components/charts/bar-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import { RowActions } from "@/components/row-actions";
import { Icon } from "@/components/icon";
import { AddExpenseModal } from "@/components/add-expense-modal";
import { LoadingState, ErrorState } from "@/components/ui/async-state";
import { useApp } from "@/components/providers";
import { api } from "@/lib/api";
import { fetchMonthlyTotals, buildWeeklySpending } from "@/lib/chart-data";
import { getCategoryMeta } from "@/lib/category-meta";
import type { DashboardSummary, Expense, ExpenseCreate } from "@/lib/types";
import {
  formatCurrency,
  formatDate,
  getErrorMessage,
  spendingFromSummary,
} from "@/lib/utils";

export default function DashboardPage() {
  const { settings } = useApp();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [recent, setRecent] = useState<Expense[]>([]);
  const [monthly, setMonthly] = useState<{ month: string; amount: number }[]>(
    []
  );
  const [weekly, setWeekly] = useState<{ day: string; amount: number }[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [categorySummary, setCategorySummary] = useState<
    ReturnType<typeof spendingFromSummary>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const year = new Date().getFullYear();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sum, rec, catSum, cats, allExpenses, monthlyData] =
        await Promise.all([
          api.getDashboardSummary(),
          api.getRecentExpenses(6),
          api.getCategorySummary(),
          api.getCategories(),
          api.getExpenses(),
          fetchMonthlyTotals(year),
        ]);
      setSummary(sum);
      setRecent(rec);
      setCategories(cats);
      setCategorySummary(
        spendingFromSummary(catSum.categories, catSum.grand_total)
      );
      setMonthly(monthlyData);
      setWeekly(buildWeeklySpending(allExpenses));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [year]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(data: ExpenseCreate) {
    await api.createExpense(data);
    await load();
  }

  async function handleDelete(id: number) {
    await api.deleteExpense(id);
    await load();
  }

  const donutData = categorySummary
    .filter((c) => c.total > 0)
    .slice(0, 6)
    .map((c) => ({
      label: c.category.name,
      value: c.total,
      color: c.category.color,
    }));

  if (loading) return <LoadingState label="Loading dashboard…" />;
  if (error || !summary)
    return <ErrorState message={error ?? "Unknown error"} onRetry={load} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle="Welcome back, here's your financial overview."
      >
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:shadow-indigo-500/50"
        >
          <Plus className="h-4 w-4" />
          Add Expense
        </button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Expenses"
          value={formatCurrency(summary.total_amount, settings.currency)}
          change={12.5}
          icon={Wallet}
          gradient="from-indigo-500 to-violet-500"
          invertTrend
        />
        <StatCard
          label="Monthly Spending"
          value={formatCurrency(summary.this_month_amount, settings.currency)}
          change={8.2}
          icon={CalendarDays}
          gradient="from-rose-500 to-pink-500"
          invertTrend
        />
        <StatCard
          label="Average Spend"
          value={formatCurrency(summary.average_amount, settings.currency)}
          change={-3.1}
          icon={TrendingUp}
          gradient="from-emerald-500 to-teal-500"
          invertTrend
        />
        <StatCard
          label="Total Transactions"
          value={String(summary.total_expenses)}
          change={5.4}
          icon={ArrowRightLeft}
          gradient="from-amber-500 to-orange-500"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Monthly Expenses</h3>
              <p className="text-sm text-muted">Spending trend over the year</p>
            </div>
            <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-500">
              {year}
            </span>
          </div>
          <LineChart
            series={[
              {
                name: "Expenses",
                color: "#6366f1",
                data: monthly.map((m) => ({
                  label: m.month,
                  value: m.amount,
                })),
              },
            ]}
          />
        </Card>

        <Card>
          <div className="mb-4">
            <h3 className="font-semibold">Spending by Category</h3>
            <p className="text-sm text-muted">Current distribution</p>
          </div>
          {donutData.length > 0 ? (
            <DonutChart data={donutData} />
          ) : (
            <p className="py-8 text-center text-sm text-muted">
              No category data yet.
            </p>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <div className="mb-4">
            <h3 className="font-semibold">Weekly Spending</h3>
            <p className="text-sm text-muted">Last 7 days</p>
          </div>
          <BarChart
            data={weekly.map((w) => ({ label: w.day, value: w.amount }))}
          />
        </Card>

        <Card className="lg:col-span-2">
          <div className="mb-4">
            <h3 className="font-semibold">Recent Transactions</h3>
            <p className="text-sm text-muted">Your latest expenses</p>
          </div>
          <div className="-mx-2 overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-muted-2">
                  <th className="px-3 py-2 font-medium">Title</th>
                  <th className="px-3 py-2 font-medium">Category</th>
                  <th className="px-3 py-2 font-medium">Amount</th>
                  <th className="px-3 py-2 font-medium">Date</th>
                  <th className="px-3 py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((e) => {
                  const cat = getCategoryMeta(e.category);
                  return (
                    <tr
                      key={e.id}
                      className="border-t border-border transition hover:bg-border/30"
                    >
                      <td className="px-3 py-3 font-medium">{e.title}</td>
                      <td className="px-3 py-3">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="grid h-7 w-7 place-items-center rounded-lg text-white"
                            style={{ background: cat.color }}
                          >
                            <Icon name={cat.icon} className="h-3.5 w-3.5" />
                          </span>
                          <span className="text-muted">{cat.name}</span>
                        </span>
                      </td>
                      <td className="px-3 py-3 font-semibold">
                        {formatCurrency(e.amount, settings.currency)}
                      </td>
                      <td className="px-3 py-3 text-muted">
                        {formatDate(e.date)}
                      </td>
                      <td className="px-3 py-3">
                        <RowActions
                          onDelete={() => handleDelete(e.id)}
                        />
                      </td>
                    </tr>
                  );
                })}
                {recent.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-3 py-8 text-center text-muted"
                    >
                      No transactions yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <AddExpenseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        categories={categories}
        onSubmit={handleCreate}
      />
    </div>
  );
}
