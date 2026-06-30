import type { CategorySummaryItem, Expense } from "./types";
import { getCategoryMeta } from "./category-meta";

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export const currencySymbols: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
  INR: "₹",
  AUD: "A$",
  CAD: "C$",
};

export function formatCurrency(value: number, currency = "USD"): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    }).format(value);
  } catch {
    const symbol = currencySymbols[currency] ?? "$";
    return `${symbol}${value.toLocaleString()}`;
  }
}

export function formatCompactCurrency(value: number, currency = "USD"): string {
  const symbol = currencySymbols[currency] ?? "$";
  if (Math.abs(value) >= 1000) {
    return `${symbol}${(value / 1000).toFixed(1)}k`;
  }
  return `${symbol}${value.toFixed(0)}`;
}

export function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export interface CategorySpend {
  category: ReturnType<typeof getCategoryMeta>;
  total: number;
  count: number;
  share: number;
}

export function spendingFromSummary(
  items: CategorySummaryItem[],
  grandTotal?: number
): CategorySpend[] {
  const grand =
    grandTotal ?? (items.reduce((s, i) => s + i.total_amount, 0) || 1);
  return items
    .map((item) => ({
      category: getCategoryMeta(item.category),
      total: item.total_amount,
      count: item.count,
      share: (item.total_amount / grand) * 100,
    }))
    .sort((a, b) => b.total - a.total);
}

export function spendingByCategoryFromExpenses(
  expenses: Expense[]
): CategorySpend[] {
  const map = new Map<string, { total: number; count: number }>();
  for (const e of expenses) {
    const cur = map.get(e.category) ?? { total: 0, count: 0 };
    cur.total += e.amount;
    cur.count += 1;
    map.set(e.category, cur);
  }
  const grand = expenses.reduce((s, e) => s + e.amount, 0) || 1;
  return [...map.entries()]
    .map(([name, { total, count }]) => ({
      category: getCategoryMeta(name),
      total,
      count,
      share: (total / grand) * 100,
    }))
    .sort((a, b) => b.total - a.total);
}

export function totalExpenses(items: Expense[]): number {
  return items.reduce((s, e) => s + e.amount, 0);
}

export function averageSpend(items: Expense[]): number {
  if (items.length === 0) return 0;
  return totalExpenses(items) / items.length;
}

export function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return "Something went wrong";
}
