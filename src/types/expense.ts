export type ExpenseCategory =
  | "food"
  | "transport"
  | "housing"
  | "utilities"
  | "entertainment"
  | "healthcare"
  | "shopping"
  | "education"
  | "travel"
  | "other";

export type PaymentMethod =
  | "cash"
  | "credit_card"
  | "debit_card"
  | "bank_transfer"
  | "digital_wallet"
  | "other";

export type RecurrenceFrequency = "weekly" | "monthly" | "yearly";

export interface Expense {
  id: string;
  amount: number;
  category: ExpenseCategory;
  description: string;
  date: string; // ISO date YYYY-MM-DD
  paymentMethod: PaymentMethod;
  notes?: string;
  isRecurring?: boolean;
  recurrenceFrequency?: RecurrenceFrequency;
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  overall: number;
  categories: Partial<Record<ExpenseCategory, number>>;
}

export interface ExpenseFilters {
  search: string;
  categories: ExpenseCategory[];
  paymentMethods: PaymentMethod[];
  dateFrom: string | null;
  dateTo: string | null;
  minAmount: number | null;
  maxAmount: number | null;
}

export interface ExpenseFormValues {
  amount: number;
  category: ExpenseCategory;
  description: string;
  date: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  isRecurring?: boolean;
  recurrenceFrequency?: RecurrenceFrequency;
}

export interface SummaryStats {
  totalSpent: number;
  thisMonth: number;
  averageExpense: number;
  remainingBudget: number;
  expenseCount: number;
  categoryBreakdown: { category: ExpenseCategory; amount: number; count: number }[];
  monthlySpending: { month: string; amount: number }[];
  dailyTrend: { date: string; amount: number }[];
}
