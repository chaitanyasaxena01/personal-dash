import { describe, it, expect } from "vitest";
import {
  cn,
  formatCurrency,
  filterExpenses,
  computeSummary,
  expensesToCsv,
  getBudgetProgress,
} from "./utils";
import { convertAmount, toBaseAmount } from "./currency";
import { generateRecurringInstances } from "./recurring";
import { DEFAULT_EXCHANGE_RATES } from "./constants";
import type { Expense, ExpenseFilters } from "@/types/expense";

const baseFilters: ExpenseFilters = {
  search: "",
  categories: [],
  paymentMethods: [],
  dateFrom: null,
  dateTo: null,
  minAmount: null,
  maxAmount: null,
  currencies: [],
};

function makeExpense(overrides: Partial<Expense> = {}): Expense {
  const amount = overrides.amount ?? 50;
  const currency = overrides.currency ?? "USD";
  return {
    id: "1",
    amount,
    currency,
    amountInBase: overrides.amountInBase ?? amount,
    category: "food",
    description: "Lunch",
    date: "2026-08-01",
    paymentMethod: "cash",
    createdAt: "2026-08-01T00:00:00.000Z",
    updatedAt: "2026-08-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("cn", () => {
  it("merges class names and resolves tailwind conflicts", () => {
    expect(cn("px-2", "px-4", "text-sm")).toBe("px-4 text-sm");
  });
});

describe("formatCurrency", () => {
  it("formats USD amounts", () => {
    expect(formatCurrency(12.5)).toMatch(/\$12\.50/);
    expect(formatCurrency(1000)).toMatch(/\$1,000\.00/);
  });

  it("formats other currencies", () => {
    expect(formatCurrency(100, "EUR")).toContain("100");
    expect(formatCurrency(1000, "JPY")).toBeTruthy();
  });
});

describe("currency conversion", () => {
  it("converts between currencies via USD", () => {
    const eur = convertAmount(100, "USD", "EUR", DEFAULT_EXCHANGE_RATES);
    expect(eur).toBeCloseTo(92, 0);
    const back = convertAmount(eur, "EUR", "USD", DEFAULT_EXCHANGE_RATES);
    expect(back).toBeCloseTo(100, 0);
  });

  it("toBaseAmount matches convert", () => {
    const base = toBaseAmount(83.5, "INR", "USD", DEFAULT_EXCHANGE_RATES);
    expect(base).toBeCloseTo(1, 1);
  });
});

describe("filterExpenses", () => {
  const expenses = [
    makeExpense({
      id: "1",
      description: "Coffee",
      category: "food",
      amount: 5,
      amountInBase: 5,
    }),
    makeExpense({
      id: "2",
      description: "Uber",
      category: "transport",
      amount: 20,
      amountInBase: 20,
      date: "2026-07-15",
    }),
    makeExpense({
      id: "3",
      description: "Netflix",
      category: "entertainment",
      amount: 15,
      amountInBase: 15,
      notes: "streaming",
      currency: "EUR",
    }),
  ];

  it("filters by search on description and notes", () => {
    expect(
      filterExpenses(expenses, { ...baseFilters, search: "coffee" })
    ).toHaveLength(1);
    expect(
      filterExpenses(expenses, { ...baseFilters, search: "stream" })
    ).toHaveLength(1);
  });

  it("filters by category", () => {
    const result = filterExpenses(expenses, {
      ...baseFilters,
      categories: ["transport"],
    });
    expect(result).toHaveLength(1);
    expect(result[0].description).toBe("Uber");
  });

  it("filters by currency", () => {
    const result = filterExpenses(expenses, {
      ...baseFilters,
      currencies: ["EUR"],
    });
    expect(result).toHaveLength(1);
    expect(result[0].description).toBe("Netflix");
  });

  it("filters by amount range (base)", () => {
    const result = filterExpenses(expenses, {
      ...baseFilters,
      minAmount: 10,
      maxAmount: 18,
    });
    expect(result).toHaveLength(1);
    expect(result[0].description).toBe("Netflix");
  });
});

describe("computeSummary", () => {
  it("computes totals and remaining budget", () => {
    const expenses = [
      makeExpense({ amount: 100, amountInBase: 100 }),
      makeExpense({ id: "2", amount: 50, amountInBase: 50 }),
    ];
    const summary = computeSummary(expenses, 1000);
    expect(summary.totalSpent).toBe(150);
    expect(summary.averageExpense).toBe(75);
    expect(summary.expenseCount).toBe(2);
    expect(summary.budgetAlerts).toBeDefined();
    expect(summary.topMerchants).toBeDefined();
  });
});

describe("expensesToCsv", () => {
  it("produces header and escaped rows", () => {
    const csv = expensesToCsv([
      makeExpense({ description: 'Lunch, "cafe"', notes: "line1\nline2" }),
    ]);
    expect(csv).toContain("Date,Description,Category");
    expect(csv).toContain('"Lunch, ""cafe"""');
    expect(csv).toContain("Currency");
  });
});

describe("getBudgetProgress", () => {
  it("caps at 100 and handles zero budget", () => {
    expect(getBudgetProgress(50, 100)).toBe(50);
    expect(getBudgetProgress(200, 100)).toBe(100);
    expect(getBudgetProgress(10, 0)).toBe(100);
    expect(getBudgetProgress(0, 0)).toBe(0);
  });
});

describe("generateRecurringInstances", () => {
  it("creates missing monthly occurrences up to today", () => {
    const seriesId = "series-1";
    // Start two months ago so at least one instance is due
    const start = new Date();
    start.setMonth(start.getMonth() - 2);
    const dateStr = start.toISOString().slice(0, 10);

    const expenses = [
      makeExpense({
        id: "r1",
        description: "Gym",
        date: dateStr,
        isRecurring: true,
        recurrenceFrequency: "monthly",
        seriesId,
        amount: 40,
        amountInBase: 40,
      }),
    ];

    const generated = generateRecurringInstances(expenses, new Date());
    expect(generated.length).toBeGreaterThanOrEqual(1);
    expect(generated.every((e) => e.seriesId === seriesId)).toBe(true);
    expect(generated.every((e) => e.description === "Gym")).toBe(true);
  });
});
