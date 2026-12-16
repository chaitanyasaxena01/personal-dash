import { describe, it, expect, vi, beforeEach } from "vitest";
import { sanitizeRedirectPath } from "./auth-redirect";
import { expensesToCsv, filterExpenses } from "./utils";
import { expenseSchema, goalSchema } from "./validations";
import { fetchLiveRates } from "./currency";
import type { Expense, ExpenseFilters } from "@/types/expense";

const emptyFilters: ExpenseFilters = {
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
  return {
    id: "1",
    amount: 25,
    currency: "USD",
    amountInBase: 25,
    category: "food",
    description: "Lunch",
    date: "2026-08-10",
    paymentMethod: "cash",
    createdAt: "2026-08-10T00:00:00.000Z",
    updatedAt: "2026-08-10T00:00:00.000Z",
    ...overrides,
  };
}

describe("sanitizeRedirectPath", () => {
  it("allows safe relative paths including query and hash", () => {
    expect(sanitizeRedirectPath("/expenses?tab=all#top")).toBe(
      "/expenses?tab=all#top"
    );
    expect(sanitizeRedirectPath("/budget")).toBe("/budget");
  });

  it("blocks open redirects and malformed targets", () => {
    const unsafe = [
      "//evil.com",
      "https://evil.com/phish",
      "@evil.com",
      ".evil.com",
      "/\\evil.com",
      "javascript:alert(1)",
      "/ok\r\nSet-Cookie: a=b",
      "",
      null,
    ];
    for (const target of unsafe) {
      expect(sanitizeRedirectPath(target, "https://app.example.com")).toBe("/");
    }
  });
});

describe("expensesToCsv formula neutralization", () => {
  it("neutralizes leading formula characters and quotes CR/LF safely", () => {
    const csv = expensesToCsv([
      makeExpense({
        description: "=CMD|' /C calc'!A0",
        notes: "+SUM(A1:A2)\r\nnext",
      }),
      makeExpense({
        id: "2",
        description: "-1+1",
        notes: "@evil",
      }),
    ]);

    expect(csv).toContain("'=CMD|' /C calc'!A0");
    expect(csv).toContain(`"'+SUM(A1:A2)\r\nnext"`);
    expect(csv).toContain("'-1+1");
    expect(csv).toContain("'@evil");
  });
});

describe("filterExpenses date range edge cases", () => {
  it("returns no matches when dateFrom is after dateTo", () => {
    const result = filterExpenses([makeExpense({ date: "2026-08-10" })], {
      ...emptyFilters,
      dateFrom: "2026-08-20",
      dateTo: "2026-08-01",
    });
    expect(result).toHaveLength(0);
  });
});

describe("validations", () => {
  const validExpense = {
    amount: 42.5,
    currency: "USD" as const,
    category: "food" as const,
    description: "Dinner",
    date: "2026-08-15",
    paymentMethod: "credit_card" as const,
  };

  it("rejects impossible calendar dates like 2026-02-31", () => {
    const res = expenseSchema.safeParse({ ...validExpense, date: "2026-02-31" });
    expect(res.success).toBe(false);
  });

  it("accepts valid leap day and rejects non-leap Feb 29", () => {
    expect(
      expenseSchema.safeParse({ ...validExpense, date: "2024-02-29" }).success
    ).toBe(true);
    expect(
      expenseSchema.safeParse({ ...validExpense, date: "2026-02-29" }).success
    ).toBe(false);
  });

  it("validates receiptDataUrl scheme", () => {
    expect(
      expenseSchema.safeParse({
        ...validExpense,
        receiptDataUrl: "javascript:alert(1)",
      }).success
    ).toBe(false);
    expect(
      expenseSchema.safeParse({
        ...validExpense,
        receiptDataUrl: "data:image/png;base64,iVBORw0KGgo=",
      }).success
    ).toBe(true);
    expect(
      expenseSchema.safeParse({
        ...validExpense,
        receiptDataUrl: "https://cdn.example.com/receipt.jpg",
      }).success
    ).toBe(true);
  });

  it("validates optional goal deadline calendar dates", () => {
    expect(
      goalSchema.safeParse({
        name: "Trip",
        targetAmount: 1000,
        currentAmount: 100,
        currency: "USD",
        deadline: "2026-02-30",
      }).success
    ).toBe(false);
    expect(
      goalSchema.safeParse({
        name: "Trip",
        targetAmount: 1000,
        currentAmount: 100,
        currency: "USD",
        deadline: "",
      }).success
    ).toBe(true);
  });
});

describe("fetchLiveRates", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("marks fallback when the remote rate API fails", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("offline"));
    const result = await fetchLiveRates();
    expect(result.isFallback).toBe(true);
    expect(result.rates.USD).toBe(1);
  });
});
