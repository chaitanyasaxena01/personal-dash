import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  format,
  parseISO,
  startOfMonth,
  endOfMonth,
  isWithinInterval,
  subMonths,
  eachDayOfInterval,
  eachMonthOfInterval,
  startOfDay,
  endOfDay,
} from "date-fns";
import { CURRENCY } from "./constants";
import type {
  Expense,
  ExpenseCategory,
  ExpenseFilters,
  SummaryStats,
} from "@/types/expense";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat(CURRENCY.locale, {
    style: "currency",
    currency: CURRENCY.code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: string, pattern = "MMM d, yyyy"): string {
  try {
    return format(parseISO(date), pattern);
  } catch {
    return date;
  }
}

export function generateId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export function filterExpenses(
  expenses: Expense[],
  filters: ExpenseFilters
): Expense[] {
  return expenses.filter((expense) => {
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const matches =
        expense.description.toLowerCase().includes(q) ||
        expense.notes?.toLowerCase().includes(q) ||
        expense.category.toLowerCase().includes(q);
      if (!matches) return false;
    }

    if (filters.categories.length > 0 && !filters.categories.includes(expense.category)) {
      return false;
    }

    if (
      filters.paymentMethods.length > 0 &&
      !filters.paymentMethods.includes(expense.paymentMethod)
    ) {
      return false;
    }

    if (filters.dateFrom || filters.dateTo) {
      const expenseDate = parseISO(expense.date);
      const from = filters.dateFrom ? startOfDay(parseISO(filters.dateFrom)) : new Date(0);
      const to = filters.dateTo ? endOfDay(parseISO(filters.dateTo)) : new Date(8640000000000000);
      if (!isWithinInterval(expenseDate, { start: from, end: to })) {
        return false;
      }
    }

    if (filters.minAmount !== null && expense.amount < filters.minAmount) {
      return false;
    }

    if (filters.maxAmount !== null && expense.amount > filters.maxAmount) {
      return false;
    }

    return true;
  });
}

export function computeSummary(
  expenses: Expense[],
  overallBudget: number
): SummaryStats {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

  const thisMonthExpenses = expenses.filter((e) => {
    const d = parseISO(e.date);
    return isWithinInterval(d, { start: monthStart, end: monthEnd });
  });
  const thisMonth = thisMonthExpenses.reduce((sum, e) => sum + e.amount, 0);

  const averageExpense =
    expenses.length > 0 ? totalSpent / expenses.length : 0;

  const remainingBudget = overallBudget - thisMonth;

  const categoryMap = new Map<ExpenseCategory, { amount: number; count: number }>();
  for (const e of thisMonthExpenses) {
    const prev = categoryMap.get(e.category) ?? { amount: 0, count: 0 };
    categoryMap.set(e.category, {
      amount: prev.amount + e.amount,
      count: prev.count + 1,
    });
  }
  const categoryBreakdown = Array.from(categoryMap.entries())
    .map(([category, data]) => ({ category, ...data }))
    .sort((a, b) => b.amount - a.amount);

  const sixMonthsAgo = startOfMonth(subMonths(now, 5));
  const months = eachMonthOfInterval({ start: sixMonthsAgo, end: monthStart });
  const monthlySpending = months.map((month) => {
    const start = startOfMonth(month);
    const end = endOfMonth(month);
    const amount = expenses
      .filter((e) => isWithinInterval(parseISO(e.date), { start, end }))
      .reduce((sum, e) => sum + e.amount, 0);
    return {
      month: format(month, "MMM yyyy"),
      amount: Math.round(amount * 100) / 100,
    };
  });

  const thirtyDaysAgo = startOfDay(subMonths(now, 1));
  const days = eachDayOfInterval({ start: thirtyDaysAgo, end: startOfDay(now) });
  const dailyMap = new Map<string, number>();
  for (const day of days) {
    dailyMap.set(format(day, "yyyy-MM-dd"), 0);
  }
  for (const e of expenses) {
    const key = e.date;
    if (dailyMap.has(key)) {
      dailyMap.set(key, (dailyMap.get(key) ?? 0) + e.amount);
    }
  }
  const dailyTrend = Array.from(dailyMap.entries()).map(([date, amount]) => ({
    date,
    amount: Math.round(amount * 100) / 100,
  }));

  return {
    totalSpent: Math.round(totalSpent * 100) / 100,
    thisMonth: Math.round(thisMonth * 100) / 100,
    averageExpense: Math.round(averageExpense * 100) / 100,
    remainingBudget: Math.round(remainingBudget * 100) / 100,
    expenseCount: expenses.length,
    categoryBreakdown,
    monthlySpending,
    dailyTrend,
  };
}

export function expensesToCsv(expenses: Expense[]): string {
  const headers = [
    "Date",
    "Description",
    "Category",
    "Amount",
    "Payment Method",
    "Notes",
    "Recurring",
    "Frequency",
  ];

  const escape = (value: string) => {
    if (value.includes(",") || value.includes('"') || value.includes("\n")) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  };

  const rows = expenses.map((e) =>
    [
      e.date,
      escape(e.description),
      e.category,
      e.amount.toFixed(2),
      e.paymentMethod,
      escape(e.notes ?? ""),
      e.isRecurring ? "yes" : "no",
      e.recurrenceFrequency ?? "",
    ].join(",")
  );

  return [headers.join(","), ...rows].join("\n");
}

export function downloadCsv(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function getBudgetProgress(spent: number, budget: number): number {
  if (budget <= 0) return spent > 0 ? 100 : 0;
  return Math.min(100, Math.round((spent / budget) * 100));
}
