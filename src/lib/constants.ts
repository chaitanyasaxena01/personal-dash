import type { ExpenseCategory, PaymentMethod } from "@/types/expense";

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

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.value, c])
) as Record<ExpenseCategory, (typeof CATEGORIES)[number]>;

export const PAYMENT_METHOD_MAP = Object.fromEntries(
  PAYMENT_METHODS.map((p) => [p.value, p])
) as Record<PaymentMethod, (typeof PAYMENT_METHODS)[number]>;

export const DEFAULT_BUDGET = {
  overall: 3000,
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

export const STORAGE_KEYS = {
  expenses: "personal-dash-expenses",
  budget: "personal-dash-budget",
  theme: "personal-dash-theme",
} as const;

export const CURRENCY = {
  code: "USD",
  symbol: "$",
  locale: "en-US",
} as const;
