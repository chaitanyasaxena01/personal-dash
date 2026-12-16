import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export function getBudgetUsagePercent(spent: number, budget: number): number {
  if (spent <= 0) return 0;
  if (budget <= 0) return 100;
  return Math.round((spent / budget) * 100);
}

export function getBudgetProgress(spent: number, budget: number): number {
  return Math.min(100, getBudgetUsagePercent(spent, budget));
}
