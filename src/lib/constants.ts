import type {
  CurrencyCode,
  ExpenseCategory,
  PaymentMethod,
} from "@/types/expense";

export const CATEGORIES: {
  value: ExpenseCategory;
  label: string;
  color: string;
  icon: string;
}[] = [
  { value: "food", label: "Food & Dining", color: "#f97316", icon: "utensils" },
  { value: "transport", label: "Transport", color: "#3b82f6", icon: "car" },
  { value: "housing", label: "Housing", color: "#8b5cf6", icon: "home" },
  { value: "utilities", label: "Utilities", color: "#06b6d4", icon: "zap" },
  {
    value: "entertainment",
    label: "Entertainment",
    color: "#ec4899",
    icon: "gamepad-2",
  },
  {
    value: "healthcare",
    label: "Healthcare",
    color: "#ef4444",
    icon: "heart-pulse",
  },
  { value: "shopping", label: "Shopping", color: "#a855f7", icon: "shopping-bag" },
  { value: "education", label: "Education", color: "#14b8a6", icon: "graduation-cap" },
  { value: "travel", label: "Travel", color: "#0ea5e9", icon: "plane" },
  { value: "other", label: "Other", color: "#64748b", icon: "more-horizontal" },
];

export const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "cash", label: "Cash" },
  { value: "credit_card", label: "Credit Card" },
  { value: "debit_card", label: "Debit Card" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "digital_wallet", label: "Digital Wallet" },
  { value: "other", label: "Other" },
];

export const CURRENCIES: {
  code: CurrencyCode;
  label: string;
  symbol: string;
  locale: string;
}[] = [
  { code: "USD", label: "US Dollar", symbol: "$", locale: "en-US" },
  { code: "EUR", label: "Euro", symbol: "€", locale: "de-DE" },
  { code: "GBP", label: "British Pound", symbol: "£", locale: "en-GB" },
  { code: "INR", label: "Indian Rupee", symbol: "₹", locale: "en-IN" },
  { code: "JPY", label: "Japanese Yen", symbol: "¥", locale: "ja-JP" },
  { code: "CAD", label: "Canadian Dollar", symbol: "C$", locale: "en-CA" },
  { code: "AUD", label: "Australian Dollar", symbol: "A$", locale: "en-AU" },
];

/** Approximate rates: how many units of currency per 1 USD */
export const DEFAULT_EXCHANGE_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  INR: 83.5,
  JPY: 149.5,
  CAD: 1.36,
  AUD: 1.53,
};

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.value, c])
) as Record<ExpenseCategory, (typeof CATEGORIES)[number]>;

export const PAYMENT_METHOD_MAP = Object.fromEntries(
  PAYMENT_METHODS.map((p) => [p.value, p])
) as Record<PaymentMethod, (typeof PAYMENT_METHODS)[number]>;

export const CURRENCY_MAP = Object.fromEntries(
  CURRENCIES.map((c) => [c.code, c])
) as Record<CurrencyCode, (typeof CURRENCIES)[number]>;

export const DEFAULT_BUDGET = {
  overall: 3000,
  currency: "USD" as CurrencyCode,
  categories: {
    food: 500,
    transport: 200,
    housing: 1200,
    utilities: 200,
    entertainment: 150,
    healthcare: 100,
    shopping: 200,
    education: 100,
    travel: 200,
    other: 150,
  } as Partial<Record<ExpenseCategory, number>>,
};

export const DEFAULT_SETTINGS = {
  baseCurrency: "USD" as CurrencyCode,
  exchangeRates: { ...DEFAULT_EXCHANGE_RATES },
};

export const GOAL_COLORS = [
  "#10b981",
  "#3b82f6",
  "#8b5cf6",
  "#f59e0b",
  "#ec4899",
  "#06b6d4",
];

export const STORAGE_KEYS = {
  expenses: "personal-dash-v2",
  theme: "personal-dash-theme",
  authLocal: "personal-dash-local-user",
} as const;

/** @deprecated use settings.baseCurrency */
export const CURRENCY = {
  code: "USD",
  symbol: "$",
  locale: "en-US",
} as const;

export const RECEIPT_MAX_BYTES = 600_000; // ~600KB after compression
