import {
  format,
  parseISO,
  startOfDay,
  endOfDay,
  isWithinInterval,
} from "date-fns";
import type {
  CurrencyCode,
  Expense,
  ExpenseFilters,
} from "@/types/expense";
import { formatCurrency as formatCurrencyAmount } from "./currency";

export {
  cn,
  generateId,
  getBudgetProgress,
  getBudgetUsagePercent,
} from "./utils-core";
export { formatCurrency } from "./currency";
export { computeSummary } from "./analytics";

export function formatDate(date: string, pattern = "MMM d, yyyy"): string {
  try {
    return format(parseISO(date), pattern);
  } catch {
    return date;
  }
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

    if (
      filters.categories.length > 0 &&
      !filters.categories.includes(expense.category)
    ) {
      return false;
    }

    if (
      filters.paymentMethods.length > 0 &&
      !filters.paymentMethods.includes(expense.paymentMethod)
    ) {
      return false;
    }

    if (filters.currencies?.length > 0 && !filters.currencies.includes(expense.currency)) {
      return false;
    }

    if (filters.dateFrom || filters.dateTo) {
      const expenseDate = parseISO(expense.date);
      if (Number.isNaN(expenseDate.getTime())) return false;
      const from = filters.dateFrom
        ? startOfDay(parseISO(filters.dateFrom))
        : new Date(0);
      const to = filters.dateTo
        ? endOfDay(parseISO(filters.dateTo))
        : new Date(8640000000000000);
      if (
        Number.isNaN(from.getTime()) ||
        Number.isNaN(to.getTime()) ||
        from > to
      ) {
        return false;
      }
      if (!isWithinInterval(expenseDate, { start: from, end: to })) {
        return false;
      }
    }

    // Filter by base amount for consistent ranges
    if (filters.minAmount !== null && expense.amountInBase < filters.minAmount) {
      return false;
    }

    if (filters.maxAmount !== null && expense.amountInBase > filters.maxAmount) {
      return false;
    }

    return true;
  });
}

export function expensesToCsv(expenses: Expense[]): string {
  const headers = [
    "Date",
    "Description",
    "Category",
    "Amount",
    "Currency",
    "Amount (Base)",
    "Payment Method",
    "Notes",
    "Recurring",
    "Frequency",
    "Series ID",
    "Has Receipt",
  ];

  const escape = (value: string) => {
    const neutralized = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
    if (
      neutralized.includes(",") ||
      neutralized.includes('"') ||
      neutralized.includes("\n") ||
      neutralized.includes("\r")
    ) {
      return `"${neutralized.replace(/"/g, '""')}"`;
    }
    return neutralized;
  };

  const rows = expenses.map((e) =>
    [
      escape(e.date),
      escape(e.description),
      escape(e.category),
      e.amount.toFixed(2),
      escape(e.currency),
      e.amountInBase.toFixed(2),
      escape(e.paymentMethod),
      escape(e.notes ?? ""),
      e.isRecurring ? "yes" : "no",
      escape(e.recurrenceFrequency ?? ""),
      escape(e.seriesId ?? ""),
      e.receiptDataUrl ? "yes" : "no",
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

export function displayExpenseAmount(
  expense: Expense,
  baseCurrency: CurrencyCode
): string {
  if (expense.currency === baseCurrency) {
    return formatCurrencyAmount(expense.amount, expense.currency);
  }
  return `${formatCurrencyAmount(expense.amount, expense.currency)} (${formatCurrencyAmount(expense.amountInBase, baseCurrency)})`;
}
