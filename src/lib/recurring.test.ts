import { describe, it, expect } from "vitest";
import {
  generateRecurringInstances,
  getUpcomingRecurring,
} from "./recurring";
import type { Expense } from "@/types/expense";

function makeRecurring(overrides: Partial<Expense> = {}): Expense {
  const amount = overrides.amount ?? 50;
  return {
    id: overrides.id ?? "r1",
    seriesId: overrides.seriesId ?? "s1",
    amount,
    currency: overrides.currency ?? "USD",
    amountInBase: overrides.amountInBase ?? amount,
    category: overrides.category ?? "utilities",
    description: overrides.description ?? "Fiber Internet",
    date: overrides.date ?? "2026-01-31",
    paymentMethod: overrides.paymentMethod ?? "credit_card",
    isRecurring: true,
    recurrenceFrequency: overrides.recurrenceFrequency ?? "monthly",
    createdAt: "2026-01-31T00:00:00.000Z",
    updatedAt: "2026-01-31T00:00:00.000Z",
    ...overrides,
  };
}

describe("recurring expense engine", () => {
  it("clones from the latest instance, strips receiptDataUrl, and avoids note stacking", () => {
    const oldest = makeRecurring({
      id: "r1",
      date: "2026-01-15",
      amount: 50,
      amountInBase: 50,
      receiptDataUrl: "data:image/jpeg;base64,AAAA",
      notes: "Monthly plan",
    });
    const latest = makeRecurring({
      id: "r2",
      date: "2026-02-15",
      amount: 65,
      amountInBase: 65,
      receiptDataUrl: "data:image/jpeg;base64,BBBB",
      notes: "Monthly plan (auto-generated)",
    });

    const generated = generateRecurringInstances(
      [oldest, latest],
      new Date("2026-03-20T00:00:00Z")
    );

    expect(generated).toHaveLength(1);
    expect(generated[0].date).toBe("2026-03-15");
    expect(generated[0].amount).toBe(65);
    expect(generated[0].receiptDataUrl).toBeUndefined();
    expect(generated[0].notes).toBe("Monthly plan (auto-generated)");
  });

  it("preserves month-end anchor across short months (Jan 31 -> Feb 28 -> Mar 31)", () => {
    const jan = makeRecurring({ id: "r1", date: "2026-01-31" });
    const generated = generateRecurringInstances(
      [jan],
      new Date("2026-04-05T00:00:00Z")
    );
    expect(generated.map((e) => e.date)).toEqual(["2026-02-28", "2026-03-31"]);
  });

  it("stops generating past recurrenceEndDate", () => {
    const jan = makeRecurring({
      id: "r1",
      date: "2026-01-10",
      recurrenceEndDate: "2026-02-20",
    });
    const generated = generateRecurringInstances(
      [jan],
      new Date("2026-05-01T00:00:00Z")
    );
    expect(generated.map((e) => e.date)).toEqual(["2026-02-10"]);
  });

  it("finds upcoming due dates for weekly series older than 12 weeks", () => {
    const oldWeekly = makeRecurring({
      id: "w1",
      seriesId: "weekly-1",
      date: "2026-01-01",
      recurrenceFrequency: "weekly",
    });
    const upcoming = getUpcomingRecurring(
      [oldWeekly],
      new Date("2026-06-01T00:00:00Z"),
      1
    );
    expect(upcoming).toHaveLength(1);
    expect(upcoming[0].nextDate).toBe("2026-06-04");
  });
});
