import {
  addDays,
  addMonths,
  addYears,
  format,
  isAfter,
  isBefore,
  parseISO,
  startOfDay,
} from "date-fns";
import type { Expense, RecurrenceFrequency } from "@/types/expense";
import { generateId } from "./utils";

function nextDate(date: Date, freq: RecurrenceFrequency): Date {
  switch (freq) {
    case "weekly":
      return addDays(date, 7);
    case "monthly":
      return addMonths(date, 1);
    case "yearly":
      return addYears(date, 1);
  }
}

/**
 * For each recurring series, materialize missing occurrences up to `through`
 * (default: today). Returns newly created expense instances.
 */
export function generateRecurringInstances(
  expenses: Expense[],
  through: Date = new Date()
): Expense[] {
  const today = startOfDay(through);
  const bySeries = new Map<string, Expense[]>();

  for (const e of expenses) {
    if (!e.isRecurring || !e.recurrenceFrequency) continue;
    const sid = e.seriesId ?? e.id;
    const list = bySeries.get(sid) ?? [];
    list.push(e);
    bySeries.set(sid, list);
  }

  const generated: Expense[] = [];

  for (const [seriesId, series] of bySeries) {
    const sorted = [...series].sort((a, b) => a.date.localeCompare(b.date));
    const template = sorted[0];
    const freq = template.recurrenceFrequency!;
    let cursor = parseISO(sorted[sorted.length - 1].date);
    const existingDates = new Set(sorted.map((e) => e.date));

    // Cap at 36 iterations to avoid runaway generation
    for (let i = 0; i < 36; i++) {
      cursor = nextDate(cursor, freq);
      if (isAfter(cursor, today)) break;
      const dateStr = format(cursor, "yyyy-MM-dd");
      if (existingDates.has(dateStr)) continue;

      const now = new Date().toISOString();
      generated.push({
        ...template,
        id: generateId(),
        seriesId,
        date: dateStr,
        createdAt: now,
        updatedAt: now,
        // Don't nest recurring generation forever on clones
        notes: template.notes
          ? `${template.notes} (auto-generated)`
          : "Auto-generated from recurring series",
      });
      existingDates.add(dateStr);
    }
  }

  return generated;
}

/** Upcoming due dates for recurring series (next 3 months) */
export function getUpcomingRecurring(
  expenses: Expense[],
  from: Date = new Date(),
  monthsAhead = 3
): { expense: Expense; nextDate: string }[] {
  const start = startOfDay(from);
  const end = addMonths(start, monthsAhead);
  const bySeries = new Map<string, Expense>();

  for (const e of expenses) {
    if (!e.isRecurring || !e.recurrenceFrequency) continue;
    const sid = e.seriesId ?? e.id;
    const prev = bySeries.get(sid);
    if (!prev || e.date > prev.date) bySeries.set(sid, e);
  }

  const upcoming: { expense: Expense; nextDate: string }[] = [];

  for (const expense of bySeries.values()) {
    let cursor = parseISO(expense.date);
    for (let i = 0; i < 12; i++) {
      cursor = nextDate(cursor, expense.recurrenceFrequency!);
      if (isBefore(cursor, start)) continue;
      if (isAfter(cursor, end)) break;
      upcoming.push({
        expense,
        nextDate: format(cursor, "yyyy-MM-dd"),
      });
      break;
    }
  }

  return upcoming.sort((a, b) => a.nextDate.localeCompare(b.nextDate));
}
