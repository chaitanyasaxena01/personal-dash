"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AppSettings,
  Budget,
  CurrencyCode,
  Expense,
  ExpenseFilters,
  ExpenseFormValues,
  Goal,
  GoalFormValues,
} from "@/types/expense";
import {
  DEFAULT_BUDGET,
  DEFAULT_SETTINGS,
  GOAL_COLORS,
  STORAGE_KEYS,
} from "@/lib/constants";
import { createSeedExpenses, createSeedGoals } from "@/lib/seed-data";
import { toBaseAmount } from "@/lib/currency";
import { generateRecurringInstances } from "@/lib/recurring";
import {
  computeSummary,
  filterExpenses,
  generateId,
} from "@/lib/utils";

const defaultFilters: ExpenseFilters = {
  search: "",
  categories: [],
  paymentMethods: [],
  dateFrom: null,
  dateTo: null,
  minAmount: null,
  maxAmount: null,
  currencies: [],
};

function normalizeExpense(
  raw: Partial<Expense> & {
    amount: number;
    category: Expense["category"];
    description: string;
    date: string;
    paymentMethod: Expense["paymentMethod"];
  },
  settings: AppSettings
): Expense {
  const currency = (raw.currency ?? settings.baseCurrency) as CurrencyCode;
  const amount = raw.amount;
  return {
    id: raw.id ?? generateId(),
    amount,
    currency,
    amountInBase:
      raw.amountInBase ??
      toBaseAmount(amount, currency, settings.baseCurrency, settings.exchangeRates),
    category: raw.category,
    description: raw.description,
    date: raw.date,
    paymentMethod: raw.paymentMethod,
    notes: raw.notes,
    isRecurring: raw.isRecurring,
    recurrenceFrequency: raw.recurrenceFrequency,
    seriesId: raw.seriesId,
    recurrenceEndDate: raw.recurrenceEndDate,
    receiptDataUrl: raw.receiptDataUrl,
    createdAt: raw.createdAt ?? new Date().toISOString(),
    updatedAt: raw.updatedAt ?? new Date().toISOString(),
  };
}

interface ExpenseState {
  expenses: Expense[];
  budget: Budget;
  goals: Goal[];
  settings: AppSettings;
  filters: ExpenseFilters;
  hydrated: boolean;
  setHydrated: (value: boolean) => void;
  addExpense: (values: ExpenseFormValues) => Expense;
  updateExpense: (id: string, values: ExpenseFormValues) => void;
  deleteExpense: (id: string) => void;
  setFilters: (filters: Partial<ExpenseFilters>) => void;
  resetFilters: () => void;
  setBudget: (budget: Budget) => void;
  setOverallBudget: (amount: number) => void;
  setCategoryBudget: (
    category: keyof Budget["categories"],
    amount: number
  ) => void;
  setBaseCurrency: (code: CurrencyCode) => void;
  setExchangeRates: (rates: AppSettings["exchangeRates"]) => void;
  recomputeBaseAmounts: () => void;
  processRecurring: () => number;
  addGoal: (values: GoalFormValues) => Goal;
  updateGoal: (id: string, values: GoalFormValues) => void;
  deleteGoal: (id: string) => void;
  contributeToGoal: (id: string, amount: number) => void;
  loadDemoData: () => void;
  clearAllExpenses: () => void;
  importSnapshot: (data: {
    expenses?: Expense[];
    budget?: Budget;
    goals?: Goal[];
    settings?: AppSettings;
  }) => void;
  exportSnapshot: () => {
    expenses: Expense[];
    budget: Budget;
    goals: Goal[];
    settings: AppSettings;
  };
  getFilteredExpenses: () => Expense[];
  getSummary: () => ReturnType<typeof computeSummary>;
}

export const useExpenseStore = create<ExpenseState>()(
  persist(
    (set, get) => ({
      expenses: [],
      budget: DEFAULT_BUDGET,
      goals: [],
      settings: DEFAULT_SETTINGS,
      filters: defaultFilters,
      hydrated: false,

      setHydrated: (value) => set({ hydrated: value }),

      addExpense: (values) => {
        const { settings } = get();
        const now = new Date().toISOString();
        const seriesId = values.isRecurring ? generateId() : undefined;
        const expense = normalizeExpense(
          {
            ...values,
            seriesId,
            createdAt: now,
            updatedAt: now,
          },
          settings
        );
        set((state) => ({ expenses: [expense, ...state.expenses] }));
        return expense;
      },

      updateExpense: (id, values) => {
        const { settings } = get();
        set((state) => ({
          expenses: state.expenses.map((e) => {
            if (e.id !== id) return e;
            return normalizeExpense(
              {
                ...e,
                ...values,
                amountInBase: undefined,
                seriesId: values.isRecurring
                  ? e.seriesId ?? e.id
                  : undefined,
                updatedAt: new Date().toISOString(),
              },
              settings
            );
          }),
        }));
      },

      deleteExpense: (id) => {
        set((state) => ({
          expenses: state.expenses.filter((e) => e.id !== id),
        }));
      },

      setFilters: (filters) => {
        set((state) => ({
          filters: { ...state.filters, ...filters },
        }));
      },

      resetFilters: () => set({ filters: defaultFilters }),

      setBudget: (budget) => set({ budget }),

      setOverallBudget: (amount) =>
        set((state) => ({
          budget: {
            ...state.budget,
            overall: Math.max(0, Number.isFinite(amount) ? amount : 0),
          },
        })),

      setCategoryBudget: (category, amount) =>
        set((state) => ({
          budget: {
            ...state.budget,
            categories: {
              ...state.budget.categories,
              [category]: Math.max(0, Number.isFinite(amount) ? amount : 0),
            },
          },
        })),

      setBaseCurrency: (code) => {
        set((state) => ({
          settings: { ...state.settings, baseCurrency: code },
          budget: { ...state.budget, currency: code },
        }));
        get().recomputeBaseAmounts();
      },

      setExchangeRates: (rates) => {
        set((state) => ({
          settings: { ...state.settings, exchangeRates: rates },
        }));
        get().recomputeBaseAmounts();
      },

      recomputeBaseAmounts: () => {
        const { settings } = get();
        set((state) => ({
          expenses: state.expenses.map((e) => ({
            ...e,
            amountInBase: toBaseAmount(
              e.amount,
              e.currency,
              settings.baseCurrency,
              settings.exchangeRates
            ),
          })),
        }));
      },

      processRecurring: () => {
        const { expenses } = get();
        const generated = generateRecurringInstances(expenses);
        if (generated.length === 0) return 0;
        set((state) => ({
          expenses: [...generated, ...state.expenses],
        }));
        return generated.length;
      },

      addGoal: (values) => {
        const now = new Date().toISOString();
        const goal: Goal = {
          id: generateId(),
          name: values.name,
          targetAmount: values.targetAmount,
          currentAmount: values.currentAmount ?? 0,
          currency: values.currency,
          deadline: values.deadline || undefined,
          notes: values.notes,
          color:
            values.color ??
            GOAL_COLORS[Math.floor(Math.random() * GOAL_COLORS.length)],
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ goals: [goal, ...state.goals] }));
        return goal;
      },

      updateGoal: (id, values) => {
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === id
              ? {
                  ...g,
                  ...values,
                  deadline: values.deadline || undefined,
                  updatedAt: new Date().toISOString(),
                }
              : g
          ),
        }));
      },

      deleteGoal: (id) => {
        set((state) => ({
          goals: state.goals.filter((g) => g.id !== id),
        }));
      },

      contributeToGoal: (id, amount) => {
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === id
              ? {
                  ...g,
                  currentAmount: Math.max(0, g.currentAmount + amount),
                  updatedAt: new Date().toISOString(),
                }
              : g
          ),
        }));
      },

      loadDemoData: () => {
        set({
          expenses: createSeedExpenses(),
          goals: createSeedGoals(),
        });
        get().recomputeBaseAmounts();
        get().processRecurring();
      },

      clearAllExpenses: () => set({ expenses: [] }),

      importSnapshot: (data) => {
        set((state) => ({
          expenses: data.expenses ?? state.expenses,
          budget: data.budget ?? state.budget,
          goals: data.goals ?? state.goals,
          settings: data.settings ?? state.settings,
        }));
        get().recomputeBaseAmounts();
      },

      exportSnapshot: () => {
        const { expenses, budget, goals, settings } = get();
        return { expenses, budget, goals, settings };
      },

      getFilteredExpenses: () => {
        const { expenses, filters } = get();
        return filterExpenses(expenses, filters);
      },

      getSummary: () => {
        const { expenses, budget } = get();
        return computeSummary(expenses, budget.overall, budget);
      },
    }),
    {
      name: STORAGE_KEYS.expenses,
      skipHydration: true,
      partialize: (state) => ({
        expenses: state.expenses,
        budget: state.budget,
        goals: state.goals,
        settings: state.settings,
      }),
      merge: (persisted, current) => {
        const p = persisted as Partial<ExpenseState> | undefined;
        const mergedSettings: AppSettings = {
          ...DEFAULT_SETTINGS,
          ...(p?.settings ?? {}),
          exchangeRates: {
            ...DEFAULT_SETTINGS.exchangeRates,
            ...(p?.settings?.exchangeRates ?? {}),
          },
        };
        const mergedBudget: Budget = {
          ...DEFAULT_BUDGET,
          ...(p?.budget ?? {}),
          currency: p?.budget?.currency ?? mergedSettings.baseCurrency,
          categories: {
            ...DEFAULT_BUDGET.categories,
            ...(p?.budget?.categories ?? {}),
          },
        };
        const normalizedExpenses = (p?.expenses ?? []).map((e) =>
          normalizeExpense(
            {
              ...e,
              currency: e.currency ?? "USD",
              amount: e.amount,
            },
            mergedSettings
          )
        );
        return {
          ...current,
          ...p,
          filters: current.filters,
          hydrated: false,
          settings: mergedSettings,
          budget: mergedBudget,
          goals: p?.goals ?? [],
          expenses: normalizedExpenses,
        };
      },
    }
  )
);
