"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search, SlidersHorizontal } from "lucide-react";
import { PageHeader, Card } from "@/components/ui/primitives";
import { RowActions } from "@/components/row-actions";
import { Icon } from "@/components/icon";
import { AddExpenseModal } from "@/components/add-expense-modal";
import { LoadingState, ErrorState } from "@/components/ui/async-state";
import { useApp } from "@/components/providers";
import { api } from "@/lib/api";
import { getCategoryMeta } from "@/lib/category-meta";
import type { Expense, ExpenseCreate } from "@/lib/types";
import { formatCurrency, formatDate, getErrorMessage } from "@/lib/utils";

type SortKey = "newest" | "oldest" | "amount-high" | "amount-low";

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "amount-high", label: "Amount: High to Low" },
  { value: "amount-low", label: "Amount: Low to High" },
];

const selectClass =
  "h-10 rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none transition focus:border-transparent focus:ring-2 focus:ring-[var(--ring)]";

export default function ExpensesPage() {
  const { settings } = useApp();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [modalOpen, setModalOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [list, cats] = await Promise.all([
        api.getExpenses(),
        api.getCategories(),
      ]);
      setExpenses(list);
      setCategories(cats);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    let list = [...expenses];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
      );
    }
    if (category !== "all")
      list = list.filter(
        (e) => e.category.toLowerCase() === category.toLowerCase()
      );
    if (dateFilter) list = list.filter((e) => e.date === dateFilter);

    list.sort((a, b) => {
      switch (sort) {
        case "oldest":
          return +new Date(a.date) - +new Date(b.date);
        case "amount-high":
          return b.amount - a.amount;
        case "amount-low":
          return a.amount - b.amount;
        default:
          return +new Date(b.date) - +new Date(a.date) || b.id - a.id;
      }
    });
    return list;
  }, [expenses, search, category, dateFilter, sort]);

  const total = filtered.reduce((s, e) => s + e.amount, 0);

  async function handleCreate(data: ExpenseCreate) {
    await api.createExpense(data);
    await load();
  }

  async function handleDelete(id: number) {
    await api.deleteExpense(id);
    await load();
  }

  if (loading) return <LoadingState label="Loading expenses…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expenses"
        subtitle={`${filtered.length} transactions · ${formatCurrency(
          total,
          settings.currency
        )} total`}
      >
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:shadow-indigo-500/50"
        >
          <Plus className="h-4 w-4" />
          Add Expense
        </button>
      </PageHeader>

      <Card className="!p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search expenses..."
              className="h-10 w-full rounded-xl border border-border bg-surface pl-10 pr-4 text-sm outline-none transition focus:border-transparent focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SlidersHorizontal className="hidden h-4 w-4 text-muted sm:block" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={selectClass}
            >
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className={selectClass}
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className={selectClass}
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      <Card className="!p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-2">
                <th className="px-5 py-3.5 font-medium">Expense Title</th>
                <th className="px-5 py-3.5 font-medium">Category</th>
                <th className="px-5 py-3.5 font-medium">Amount</th>
                <th className="px-5 py-3.5 font-medium">Date</th>
                <th className="px-5 py-3.5 font-medium">Description</th>
                <th className="px-5 py-3.5 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => {
                const cat = getCategoryMeta(e.category);
                return (
                  <tr
                    key={e.id}
                    className="border-b border-border transition last:border-0 hover:bg-border/30"
                  >
                    <td className="px-5 py-3.5 font-medium">{e.title}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
                        style={{
                          background: `${cat.color}1a`,
                          color: cat.color,
                        }}
                      >
                        <Icon name={cat.icon} className="h-3.5 w-3.5" />
                        {cat.name}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-semibold">
                      {formatCurrency(e.amount, settings.currency)}
                    </td>
                    <td className="px-5 py-3.5 text-muted">
                      {formatDate(e.date)}
                    </td>
                    <td className="max-w-[220px] truncate px-5 py-3.5 text-muted">
                      {e.description || "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <RowActions onDelete={() => handleDelete(e.id)} />
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center text-muted">
                    <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-border/50">
                      <Search className="h-5 w-5" />
                    </div>
                    No expenses match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <AddExpenseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        categories={categories}
        onSubmit={handleCreate}
      />
    </div>
  );
}
