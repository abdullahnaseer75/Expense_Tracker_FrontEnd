import type {
  CategorySummary,
  DashboardSummary,
  Expense,
  ExpenseCreate,
  ExpenseUpdate,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api-backend";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public detail?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!res.ok) {
    let detail: unknown;
    try {
      detail = await res.json();
    } catch {
      detail = null;
    }
    const message =
      typeof detail === "object" &&
      detail !== null &&
      "detail" in detail &&
      typeof (detail as { detail: unknown }).detail === "string"
        ? (detail as { detail: string }).detail
        : `Request failed (${res.status})`;
    throw new ApiError(message, res.status, detail);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export const api = {
  getExpenses: () => request<Expense[]>("/expenses"),

  getExpense: (id: number) => request<Expense>(`/expenses/${id}`),

  createExpense: (body: ExpenseCreate) =>
    request<Expense>("/expenses", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  updateExpense: (id: number, body: ExpenseUpdate) =>
    request<Expense>(`/expenses/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  deleteExpense: (id: number) =>
    request<void>(`/expenses/${id}`, { method: "DELETE" }),

  filterByCategory: (category: string) =>
    request<Expense[]>(
      `/expenses/filter/category/${encodeURIComponent(category)}`
    ),

  filterByDate: (date: string) =>
    request<Expense[]>(`/expenses/filter/date/${date}`),

  filterByMonth: (year: number, month: number) =>
    request<Expense[]>(
      `/expenses/filter/month?year=${year}&month=${month}`
    ),

  getDashboardSummary: () =>
    request<DashboardSummary>("/dashboard/summary"),

  getRecentExpenses: (limit = 5) =>
    request<Expense[]>(`/dashboard/recent?limit=${limit}`),

  getCategorySummary: () =>
    request<CategorySummary>("/dashboard/category-summary"),

  getCategories: () => request<string[]>("/categories"),
};
