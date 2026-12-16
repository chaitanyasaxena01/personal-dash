import { describe, it, expect, beforeEach } from "vitest";
import { useExpenseStore } from "./useExpenseStore";
import { DEFAULT_BUDGET, DEFAULT_SETTINGS } from "@/lib/constants";

describe("useExpenseStore", () => {
  beforeEach(() => {
    useExpenseStore.setState({
      expenses: [],
      budget: {
        ...DEFAULT_BUDGET,
        categories: { ...DEFAULT_BUDGET.categories },
      },
      goals: [],
      settings: {
        ...DEFAULT_SETTINGS,
        exchangeRates: { ...DEFAULT_SETTINGS.exchangeRates },
      },
      hydrated: true,
    });
  });

  it("recomputes amountInBase when editing an expense's amount or currency", () => {
    const store = useExpenseStore.getState();
    store.setBaseCurrency("USD");
    const created = store.addExpense({
      amount: 100,
      currency: "USD",
      category: "food",
      description: "Dinner",
      date: "2026-08-10",
      paymentMethod: "credit_card",
    });
    expect(created.amountInBase).toBe(100);

    // Edit amount and currency to EUR (rate 0.92 EUR per 1 USD -> 92 EUR = 100 USD)
    useExpenseStore.getState().updateExpense(created.id, {
      amount: 184,
      currency: "EUR",
      category: "food",
      description: "Dinner in Paris",
      date: "2026-08-10",
      paymentMethod: "credit_card",
    });

    const updated = useExpenseStore.getState().expenses[0];
    expect(updated.amount).toBe(184);
    expect(updated.currency).toBe("EUR");
    expect(updated.amountInBase).toBeCloseTo(200, 1);
  });

  it("converts demo seed data to the currently selected baseCurrency", () => {
    useExpenseStore.getState().setBaseCurrency("EUR");
    useExpenseStore.getState().loadDemoData();

    const { expenses, settings } = useExpenseStore.getState();
    expect(settings.baseCurrency).toBe("EUR");
    const usdSeed = expenses.find((e) => e.currency === "USD");
    expect(usdSeed).toBeDefined();
    expect(usdSeed!.amountInBase).toBeCloseTo(
      usdSeed!.amount * settings.exchangeRates.EUR,
      1
    );
  });

  it("clamps negative and non-finite budget inputs to zero", () => {
    useExpenseStore.getState().setOverallBudget(-500);
    useExpenseStore.getState().setCategoryBudget("food", Number.NaN);

    const { budget } = useExpenseStore.getState();
    expect(budget.overall).toBe(0);
    expect(budget.categories.food).toBe(0);
  });

  it("exports and imports settings in snapshots", () => {
    useExpenseStore.getState().setBaseCurrency("GBP");
    const snapshot = useExpenseStore.getState().exportSnapshot();
    expect(snapshot.settings.baseCurrency).toBe("GBP");

    useExpenseStore.getState().setBaseCurrency("USD");
    useExpenseStore.getState().importSnapshot(snapshot);
    expect(useExpenseStore.getState().settings.baseCurrency).toBe("GBP");
  });
});
