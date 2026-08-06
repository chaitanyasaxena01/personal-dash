"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Budget,
  Expense,
  ExpenseFilters,
  ExpenseFormValues,
} from "@/types/expense";
import { DEFAULT_BUDGET, STORAGE_KEYS } from "@/lib/constants";
import { createSeedExpenses } from "@/lib/seed-data";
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
};

interface ExpenseState {
  expenses: Expense[];
  budget: Budget;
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
  setCategoryBudget: (category: keyof Budget["categories"], amount: number) => void;
  loadDemoData: () => void;
  clearAllExpenses: () => void;
  getFilteredExpenses: () => Expense[];
  getSummary: () => ReturnType<typeof computeSummary>;
}

export const useExpenseStore = create<ExpenseState>()(
  persist(
    (set, get) => ({
      expenses: [],
      budget: DEFAULT_BUDGET,
      filters: defaultFilters,
      hydrated: false,

      setHydrated: (value) => set({ hydrated: value }),

      addExpense: (values) => {
        const now = new Date().toISOString();
        const expense: Expense = {
          id: generateId(),
          amount: values.amount,
          category: values.category,
          description: values.description,
          date: values.date,
          paymentMethod: values.paymentMethod,
          notes: values.notes,
          isRecurring: values.isRecurring,
          recurrenceFrequency: values.recurrenceFrequency,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ expenses: [expense, ...state.expenses] }));
        return expense;
      },

      updateExpense: (id, values) => {
        set((state) => ({
          expenses: state.expenses.map((e) =>
            e.id === id
              ? {
                  ...e,
                  ...values,
                  updatedAt: new Date().toISOString(),
                }
              : e
          ),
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
          budget: { ...state.budget, overall: amount },
        })),

      setCategoryBudget: (category, amount) =>
        set((state) => ({
          budget: {
            ...state.budget,
            categories: {
              ...state.budget.categories,
              [category]: amount,
            },
          },
        })),

      loadDemoData: () => {
        set({ expenses: createSeedExpenses() });
      },

      clearAllExpenses: () => set({ expenses: [] }),

      getFilteredExpenses: () => {
        const { expenses, filters } = get();
        return filterExpenses(expenses, filters);
      },

      getSummary: () => {
        const { expenses, budget } = get();
        return computeSummary(expenses, budget.overall);
      },
    }),
    {
      name: STORAGE_KEYS.expenses,
      partialize: (state) => ({
        expenses: state.expenses,
        budget: state.budget,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
