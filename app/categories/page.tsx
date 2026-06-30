"use client";

import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/primitives";
import { Icon } from "@/components/icon";
import { LoadingState, ErrorState } from "@/components/ui/async-state";
import { useApp } from "@/components/providers";
import { api } from "@/lib/api";
import { getCategoryMeta } from "@/lib/category-meta";
import type { CategorySummaryItem } from "@/lib/types";
import { formatCurrency, getErrorMessage } from "@/lib/utils";

export default function CategoriesPage() {
  const { settings } = useApp();
  const [items, setItems] = useState<CategorySummaryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const summary = await api.getCategorySummary();
      setItems(summary.categories);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <LoadingState label="Loading categories…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        subtitle="Categories are created automatically when you add expenses."
      />

      {items.length === 0 ? (
        <div className="card-surface rounded-3xl px-6 py-16 text-center">
          <p className="text-muted">No categories yet.</p>
          <p className="mt-1 text-sm text-muted-2">
            Add an expense with a category name to see it here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => {
            const cat = getCategoryMeta(item.category);
            return (
              <div
                key={item.category}
                className="card-surface group relative overflow-hidden rounded-3xl p-5 transition-all hover:-translate-y-0.5 hover:shadow-card"
              >
                <div
                  className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-20 blur-2xl transition-opacity group-hover:opacity-40"
                  style={{ background: cat.color }}
                />
                <span
                  className="grid h-12 w-12 place-items-center rounded-2xl text-white shadow-lg"
                  style={{
                    background: cat.color,
                    boxShadow: `0 8px 20px -6px ${cat.color}`,
                  }}
                >
                  <Icon name={cat.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-semibold">{cat.name}</h3>
                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <p className="text-xs text-muted">Total spent</p>
                    <p className="text-lg font-bold">
                      {formatCurrency(item.total_amount, settings.currency)}
                    </p>
                  </div>
                  <span className="rounded-full bg-border/60 px-2.5 py-1 text-xs font-medium text-muted">
                    {item.count}{" "}
                    {item.count === 1 ? "expense" : "expenses"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="rounded-2xl border border-dashed border-border bg-border/20 px-5 py-4 text-sm text-muted">
        <p className="font-medium text-foreground">How categories work</p>
        <p className="mt-1">
          The API derives categories from your expenses. To add a new category,
          create an expense on the{" "}
          <a href="/expenses" className="text-indigo-500 hover:underline">
            Expenses
          </a>{" "}
          page and enter a category name.
        </p>
      </div>
    </div>
  );
}
