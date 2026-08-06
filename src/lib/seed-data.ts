import type { Expense } from "@/types/expense";
import { generateId } from "./utils";
import { format, subDays, subMonths } from "date-fns";

function daysAgo(n: number): string {
  return format(subDays(new Date(), n), "yyyy-MM-dd");
}

function monthsAgo(n: number, day = 15): string {
  const d = subMonths(new Date(), n);
  d.setDate(Math.min(day, 28));
  return format(d, "yyyy-MM-dd");
}

const now = new Date().toISOString();

export function createSeedExpenses(): Expense[] {
  const seeds: Omit<Expense, "id" | "createdAt" | "updatedAt">[] = [
    {
      amount: 48.5,
      category: "food",
      description: "Grocery run – Trader Joe's",
      date: daysAgo(1),
      paymentMethod: "debit_card",
      notes: "Weekly groceries",
    },
    {
      amount: 12.99,
      category: "entertainment",
      description: "Netflix subscription",
      date: daysAgo(2),
      paymentMethod: "credit_card",
      isRecurring: true,
      recurrenceFrequency: "monthly",
    },
    {
      amount: 65.0,
      category: "transport",
      description: "Gas fill-up",
      date: daysAgo(3),
      paymentMethod: "credit_card",
    },
    {
      amount: 1200,
      category: "housing",
      description: "Monthly rent",
      date: daysAgo(5),
      paymentMethod: "bank_transfer",
      isRecurring: true,
      recurrenceFrequency: "monthly",
    },
    {
      amount: 89.99,
      category: "utilities",
      description: "Electric bill",
      date: daysAgo(6),
      paymentMethod: "bank_transfer",
      isRecurring: true,
      recurrenceFrequency: "monthly",
    },
    {
      amount: 32.4,
      category: "food",
      description: "Dinner with friends",
      date: daysAgo(7),
      paymentMethod: "digital_wallet",
    },
    {
      amount: 149.0,
      category: "shopping",
      description: "Running shoes",
      date: daysAgo(10),
      paymentMethod: "credit_card",
    },
    {
      amount: 45.0,
      category: "healthcare",
      description: "Pharmacy – prescriptions",
      date: daysAgo(12),
      paymentMethod: "debit_card",
    },
    {
      amount: 29.99,
      category: "education",
      description: "Online course subscription",
      date: daysAgo(14),
      paymentMethod: "credit_card",
      isRecurring: true,
      recurrenceFrequency: "monthly",
    },
    {
      amount: 220.0,
      category: "travel",
      description: "Weekend train tickets",
      date: daysAgo(18),
      paymentMethod: "credit_card",
    },
    {
      amount: 18.75,
      category: "food",
      description: "Coffee & pastry",
      date: daysAgo(0),
      paymentMethod: "digital_wallet",
    },
    {
      amount: 55.0,
      category: "entertainment",
      description: "Concert tickets",
      date: daysAgo(20),
      paymentMethod: "credit_card",
    },
    {
      amount: 42.0,
      category: "transport",
      description: "Uber rides",
      date: daysAgo(4),
      paymentMethod: "digital_wallet",
    },
    {
      amount: 75.5,
      category: "food",
      description: "Farmers market",
      date: daysAgo(9),
      paymentMethod: "cash",
    },
    {
      amount: 110.0,
      category: "utilities",
      description: "Internet & phone",
      date: daysAgo(8),
      paymentMethod: "bank_transfer",
      isRecurring: true,
      recurrenceFrequency: "monthly",
    },
    // Prior months for charts
    {
      amount: 1150,
      category: "housing",
      description: "Rent",
      date: monthsAgo(1, 5),
      paymentMethod: "bank_transfer",
      isRecurring: true,
      recurrenceFrequency: "monthly",
    },
    {
      amount: 420,
      category: "food",
      description: "Groceries & dining",
      date: monthsAgo(1, 12),
      paymentMethod: "debit_card",
    },
    {
      amount: 180,
      category: "transport",
      description: "Commute & gas",
      date: monthsAgo(1, 18),
      paymentMethod: "credit_card",
    },
    {
      amount: 1180,
      category: "housing",
      description: "Rent",
      date: monthsAgo(2, 5),
      paymentMethod: "bank_transfer",
    },
    {
      amount: 390,
      category: "food",
      description: "Food spending",
      date: monthsAgo(2, 14),
      paymentMethod: "debit_card",
    },
    {
      amount: 250,
      category: "shopping",
      description: "Clothes & home",
      date: monthsAgo(2, 20),
      paymentMethod: "credit_card",
    },
    {
      amount: 1200,
      category: "housing",
      description: "Rent",
      date: monthsAgo(3, 5),
      paymentMethod: "bank_transfer",
    },
    {
      amount: 510,
      category: "food",
      description: "Food & dining out",
      date: monthsAgo(3, 16),
      paymentMethod: "debit_card",
    },
    {
      amount: 340,
      category: "travel",
      description: "Day trip",
      date: monthsAgo(3, 22),
      paymentMethod: "credit_card",
    },
    {
      amount: 1190,
      category: "housing",
      description: "Rent",
      date: monthsAgo(4, 5),
      paymentMethod: "bank_transfer",
    },
    {
      amount: 280,
      category: "entertainment",
      description: "Streaming + events",
      date: monthsAgo(4, 11),
      paymentMethod: "credit_card",
    },
    {
      amount: 1200,
      category: "housing",
      description: "Rent",
      date: monthsAgo(5, 5),
      paymentMethod: "bank_transfer",
    },
    {
      amount: 450,
      category: "food",
      description: "Monthly food",
      date: monthsAgo(5, 15),
      paymentMethod: "debit_card",
    },
  ];

  return seeds.map((s) => ({
    ...s,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  }));
}
