import { describe, it, expect } from "vitest";
import { computeSummary } from "./analytics";
import { DEFAULT_BUDGET } from "./constants";
import type { Expense } from "@/types/expense";

function makeExpense(overrides: Partial<Expense> = {}): Expense {
  const amount = overrides.amount ?? 100;
  return {
    id: overrides.id ?? "e1",
    amount,
    currency: overrides.currency ?? "USD",
    amountInBase: overrides.amountInBase ?? amount,
    category: overrides.category ?? "food",
    description: overrides.description ?? "Groceries",
    date: overrides.date ?? "2026-08-10",
    paymentMethod: overrides.paymentMethod ?? "credit_card",
    createdAt: "2026-08-10T00:00:00.000Z",
    updatedAt: "2026-08-10T00:00:00.000Z",
    ...overrides,
  };
}

describe("computeSummary", () => {
  const fixedNow = new Date("2026-08-15T12:00:00.000Z");

  it("computes deterministic monthly totals, MoM change, and exact 30-day dailyTrend", () => {
    const expenses = [
      makeExpense({ id: "1", date: "2026-08-05", amount: 300, description: "Trader Joe's" }),
      makeExpense({ id: "2", date: "2026-08-10", amount: 150, description: "Trader Joe's", category: "food" }),
      makeExpense({ id: "3", date: "2026-07-12", amount: 300, description: "Whole Foods" }),
    ];

    const summary = computeSummary(expenses, 1000, DEFAULT_BUDGET, fixedNow);

    expect(summary.thisMonth).toBe(450);
    expect(summary.previousMonth).toBe(300);
    expect(summary.monthOverMonthChange).toBe(50);
    expect(summary.remainingBudget).toBe(550);
    expect(summary.dailyTrend).toHaveLength(30);
    expect(summary.dailyTrend[0].date).toBe("2026-07-17");
    expect(summary.dailyTrend[29].date).toBe("2026-08-15");
    expect(summary.topMerchants[0]).toEqual({
      name: "Trader Joe's",
      amount: 450,
      count: 2,
    });
  });

  it("reports uncapped over-budget percentages in alerts", () => {
    const expenses = [
      makeExpense({ id: "1", date: "2026-08-02", amount: 1500, category: "food" }),
    ];
    const budget = {
      ...DEFAULT_BUDGET,
      overall: 1000,
      categories: { ...DEFAULT_BUDGET.categories, food: 500 },
    };

    const summary = computeSummary(expenses, budget.overall, budget, fixedNow);
    const overallAlert = summary.budgetAlerts.find((a) => a.id === "overall-danger");
    const foodAlert = summary.budgetAlerts.find((a) => a.id === "cat-food-danger");

    expect(overallAlert?.progress).toBe(150);
    expect(overallAlert?.message).toContain("150%");
    expect(foodAlert?.progress).toBe(300);
    expect(foodAlert?.message).toContain("300%");
  });
});
