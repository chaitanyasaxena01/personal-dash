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

export type CurrencyCode = "USD" | "EUR" | "GBP" | "INR" | "JPY" | "CAD" | "AUD";

export interface Expense {
  id: string;
  amount: number;
  currency: CurrencyCode;
  /** Amount converted to base currency (for totals) */
  amountInBase: number;
  category: ExpenseCategory;
  description: string;
  date: string; // ISO date YYYY-MM-DD
  paymentMethod: PaymentMethod;
  notes?: string;
  isRecurring?: boolean;
  recurrenceFrequency?: RecurrenceFrequency;
  /** Links instances of the same recurring series */
  seriesId?: string;
  /** Last date this series was generated through (YYYY-MM-DD) */
  recurrenceEndDate?: string;
  /** Base64 data URL or remote URL for receipt image */
  receiptDataUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  overall: number;
  currency: CurrencyCode;
  categories: Partial<Record<ExpenseCategory, number>>;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  currency: CurrencyCode;
  deadline?: string;
  category?: ExpenseCategory | "savings";
  notes?: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseFilters {
  search: string;
  categories: ExpenseCategory[];
  paymentMethods: PaymentMethod[];
  dateFrom: string | null;
  dateTo: string | null;
  minAmount: number | null;
  maxAmount: number | null;
  currencies: CurrencyCode[];
}

export interface ExpenseFormValues {
  amount: number;
  currency: CurrencyCode;
  category: ExpenseCategory;
  description: string;
  date: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  isRecurring?: boolean;
  recurrenceFrequency?: RecurrenceFrequency;
  receiptDataUrl?: string;
}

export interface GoalFormValues {
  name: string;
  targetAmount: number;
  currentAmount: number;
  currency: CurrencyCode;
  deadline?: string;
  notes?: string;
  color?: string;
}

export interface AppSettings {
  baseCurrency: CurrencyCode;
  /** Rates relative to USD (1 USD = X foreign) — stored as USD-based map */
  exchangeRates: Record<CurrencyCode, number>;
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
  previousMonth: number;
  monthOverMonthChange: number | null;
  topMerchants: { name: string; amount: number; count: number }[];
  budgetAlerts: BudgetAlert[];
}

export interface BudgetAlert {
  id: string;
  severity: "warning" | "danger" | "info";
  title: string;
  message: string;
  category?: ExpenseCategory;
  progress: number;
}

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  provider: "supabase" | "local";
}
