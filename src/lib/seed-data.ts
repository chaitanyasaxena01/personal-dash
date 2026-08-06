import type { Expense, Goal } from "@/types/expense";
import { generateId } from "./utils-core";
import { format, subDays, subMonths } from "date-fns";
import { toBaseAmount } from "./currency";
import { DEFAULT_EXCHANGE_RATES } from "./constants";

function daysAgo(n: number): string {
  return format(subDays(new Date(), n), "yyyy-MM-dd");
}

function monthsAgo(n: number, day = 15): string {
  const d = subMonths(new Date(), n);
  d.setDate(Math.min(day, 28));
  return format(d, "yyyy-MM-dd");
}

const now = new Date().toISOString();
const base = "USD" as const;

function exp(
  partial: Omit<
    Expense,
    "id" | "createdAt" | "updatedAt" | "amountInBase" | "currency"
  > & { currency?: Expense["currency"] }
): Expense {
  const currency = partial.currency ?? "USD";
  return {
    ...partial,
    currency,
    amountInBase: toBaseAmount(
      partial.amount,
      currency,
      base,
      DEFAULT_EXCHANGE_RATES
    ),
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createSeedExpenses(): Expense[] {
  const rentSeries = generateId();
  const netflixSeries = generateId();

  return [
    exp({
      amount: 48.5,
      category: "food",
      description: "Grocery run – Trader Joe's",
      date: daysAgo(1),
      paymentMethod: "debit_card",
      notes: "Weekly groceries",
    }),
    exp({
      amount: 12.99,
      category: "entertainment",
      description: "Netflix subscription",
      date: daysAgo(2),
      paymentMethod: "credit_card",
      isRecurring: true,
      recurrenceFrequency: "monthly",
      seriesId: netflixSeries,
    }),
    exp({
      amount: 65.0,
      category: "transport",
      description: "Gas fill-up",
      date: daysAgo(3),
      paymentMethod: "credit_card",
    }),
    exp({
      amount: 1200,
      category: "housing",
      description: "Monthly rent",
      date: daysAgo(5),
      paymentMethod: "bank_transfer",
      isRecurring: true,
      recurrenceFrequency: "monthly",
      seriesId: rentSeries,
    }),
    exp({
      amount: 89.99,
      category: "utilities",
      description: "Electric bill",
      date: daysAgo(6),
      paymentMethod: "bank_transfer",
      isRecurring: true,
      recurrenceFrequency: "monthly",
      seriesId: generateId(),
    }),
    exp({
      amount: 32.4,
      category: "food",
      description: "Dinner with friends",
      date: daysAgo(7),
      paymentMethod: "digital_wallet",
      currency: "EUR",
    }),
    exp({
      amount: 149.0,
      category: "shopping",
      description: "Running shoes",
      date: daysAgo(10),
      paymentMethod: "credit_card",
    }),
    exp({
      amount: 45.0,
      category: "healthcare",
      description: "Pharmacy – prescriptions",
      date: daysAgo(12),
      paymentMethod: "debit_card",
    }),
    exp({
      amount: 29.99,
      category: "education",
      description: "Online course subscription",
      date: daysAgo(14),
      paymentMethod: "credit_card",
      isRecurring: true,
      recurrenceFrequency: "monthly",
      seriesId: generateId(),
    }),
    exp({
      amount: 220.0,
      category: "travel",
      description: "Weekend train tickets",
      date: daysAgo(18),
      paymentMethod: "credit_card",
      currency: "GBP",
    }),
    exp({
      amount: 18.75,
      category: "food",
      description: "Coffee & pastry",
      date: daysAgo(0),
      paymentMethod: "digital_wallet",
    }),
    exp({
      amount: 55.0,
      category: "entertainment",
      description: "Concert tickets",
      date: daysAgo(20),
      paymentMethod: "credit_card",
    }),
    exp({
      amount: 42.0,
      category: "transport",
      description: "Uber rides",
      date: daysAgo(4),
      paymentMethod: "digital_wallet",
    }),
    exp({
      amount: 75.5,
      category: "food",
      description: "Farmers market",
      date: daysAgo(9),
      paymentMethod: "cash",
    }),
    exp({
      amount: 110.0,
      category: "utilities",
      description: "Internet & phone",
      date: daysAgo(8),
      paymentMethod: "bank_transfer",
      isRecurring: true,
      recurrenceFrequency: "monthly",
      seriesId: generateId(),
    }),
    exp({
      amount: 2500,
      category: "food",
      description: "Delhi street food tour",
      date: daysAgo(11),
      paymentMethod: "digital_wallet",
      currency: "INR",
    }),
    exp({
      amount: 1150,
      category: "housing",
      description: "Rent",
      date: monthsAgo(1, 5),
      paymentMethod: "bank_transfer",
      isRecurring: true,
      recurrenceFrequency: "monthly",
      seriesId: rentSeries,
    }),
    exp({
      amount: 420,
      category: "food",
      description: "Groceries & dining",
      date: monthsAgo(1, 12),
      paymentMethod: "debit_card",
    }),
    exp({
      amount: 180,
      category: "transport",
      description: "Commute & gas",
      date: monthsAgo(1, 18),
      paymentMethod: "credit_card",
    }),
    exp({
      amount: 1180,
      category: "housing",
      description: "Rent",
      date: monthsAgo(2, 5),
      paymentMethod: "bank_transfer",
      isRecurring: true,
      recurrenceFrequency: "monthly",
      seriesId: rentSeries,
    }),
    exp({
      amount: 390,
      category: "food",
      description: "Food spending",
      date: monthsAgo(2, 14),
      paymentMethod: "debit_card",
    }),
    exp({
      amount: 250,
      category: "shopping",
      description: "Clothes & home",
      date: monthsAgo(2, 20),
      paymentMethod: "credit_card",
    }),
    exp({
      amount: 1200,
      category: "housing",
      description: "Rent",
      date: monthsAgo(3, 5),
      paymentMethod: "bank_transfer",
      isRecurring: true,
      recurrenceFrequency: "monthly",
      seriesId: rentSeries,
    }),
    exp({
      amount: 510,
      category: "food",
      description: "Food & dining out",
      date: monthsAgo(3, 16),
      paymentMethod: "debit_card",
    }),
    exp({
      amount: 340,
      category: "travel",
      description: "Day trip",
      date: monthsAgo(3, 22),
      paymentMethod: "credit_card",
    }),
    exp({
      amount: 1190,
      category: "housing",
      description: "Rent",
      date: monthsAgo(4, 5),
      paymentMethod: "bank_transfer",
      isRecurring: true,
      recurrenceFrequency: "monthly",
      seriesId: rentSeries,
    }),
    exp({
      amount: 280,
      category: "entertainment",
      description: "Streaming + events",
      date: monthsAgo(4, 11),
      paymentMethod: "credit_card",
    }),
    exp({
      amount: 1200,
      category: "housing",
      description: "Rent",
      date: monthsAgo(5, 5),
      paymentMethod: "bank_transfer",
      isRecurring: true,
      recurrenceFrequency: "monthly",
      seriesId: rentSeries,
    }),
    exp({
      amount: 450,
      category: "food",
      description: "Monthly food",
      date: monthsAgo(5, 15),
      paymentMethod: "debit_card",
    }),
  ];
}

export function createSeedGoals(): Goal[] {
  const t = new Date().toISOString();
  return [
    {
      id: generateId(),
      name: "Emergency fund",
      targetAmount: 10000,
      currentAmount: 4200,
      currency: "USD",
      deadline: format(subMonths(new Date(), -6), "yyyy-MM-dd"),
      color: "#10b981",
      notes: "6 months of expenses",
      createdAt: t,
      updatedAt: t,
    },
    {
      id: generateId(),
      name: "Japan trip",
      targetAmount: 3000,
      currentAmount: 850,
      currency: "USD",
      deadline: format(subMonths(new Date(), -4), "yyyy-MM-dd"),
      color: "#3b82f6",
      notes: "Flights + hotel",
      createdAt: t,
      updatedAt: t,
    },
    {
      id: generateId(),
      name: "New laptop",
      targetAmount: 1800,
      currentAmount: 1200,
      currency: "USD",
      color: "#8b5cf6",
      createdAt: t,
      updatedAt: t,
    },
  ];
}
