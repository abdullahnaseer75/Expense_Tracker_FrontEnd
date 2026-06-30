import { api } from "./api";
import type { Expense } from "./types";

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export async function fetchMonthlyTotals(
  year: number
): Promise<{ month: string; amount: number }[]> {
  const batches = await Promise.all(
    Array.from({ length: 12 }, (_, i) => api.filterByMonth(year, i + 1))
  );
  return batches.map((expenses, i) => ({
    month: MONTH_LABELS[i],
    amount: sumAmounts(expenses),
  }));
}

export function buildWeeklySpending(
  expenses: Expense[]
): { day: string; amount: number }[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const buckets: { day: string; amount: number; date: Date }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    buckets.push({
      day: DAY_LABELS[d.getDay()],
      amount: 0,
      date: d,
    });
  }

  for (const e of expenses) {
    const ed = new Date(e.date + "T00:00:00");
    for (const b of buckets) {
      if (ed.getTime() === b.date.getTime()) {
        b.amount += e.amount;
        break;
      }
    }
  }

  return buckets.map(({ day, amount }) => ({ day, amount }));
}

function sumAmounts(expenses: Expense[]): number {
  return expenses.reduce((s, e) => s + e.amount, 0);
}
