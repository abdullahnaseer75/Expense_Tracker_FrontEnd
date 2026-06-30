/** Matches backend Expense response */
export interface Expense {
  id: number;
  title: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  description: string;
}

export interface ExpenseCreate {
  title: string;
  amount: number;
  category: string;
  date: string;
  description?: string;
}

export interface ExpenseUpdate {
  title?: string;
  amount?: number;
  category?: string;
  date?: string;
  description?: string;
}

export interface DashboardSummary {
  total_expenses: number;
  total_amount: number;
  average_amount: number;
  this_month_count: number;
  this_month_amount: number;
}

export interface CategorySummaryItem {
  category: string;
  count: number;
  total_amount: number;
}

export interface CategorySummary {
  categories: CategorySummaryItem[];
  grand_total: number;
}

export interface CategoryMeta {
  name: string;
  icon: string;
  color: string;
}
