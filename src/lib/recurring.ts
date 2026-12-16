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
import { generateId } from "./utils-core";

const AUTO_GENERATED_NOTE = "Auto-generated from recurring series";
const AUTO_GENERATED_SUFFIX = " (auto-generated)";

function advanceDate(
  anchor: Date,
  freq: RecurrenceFrequency,
  steps: number
): Date {
  switch (freq) {
    case "weekly":
      return addDays(anchor, steps * 7);
    case "monthly":
      return addMonths(anchor, steps);
    case "yearly":
      return addYears(anchor, steps);
  }
}

function buildGeneratedNotes(rawNotes?: string): string {
  if (!rawNotes) return AUTO_GENERATED_NOTE;
  const trimmed = rawNotes.trim();
  if (!trimmed || trimmed === AUTO_GENERATED_NOTE) return AUTO_GENERATED_NOTE;
  const cleaned = trimmed.endsWith(AUTO_GENERATED_SUFFIX)
    ? trimmed.slice(0, -AUTO_GENERATED_SUFFIX.length).trim()
    : trimmed;
  return cleaned ? `${cleaned}${AUTO_GENERATED_SUFFIX}` : AUTO_GENERATED_NOTE;
}

function effectiveUpperBound(today: Date, endDateStr?: string): Date {
  if (!endDateStr) return today;
  const parsedEnd = startOfDay(parseISO(endDateStr));
  if (Number.isNaN(parsedEnd.getTime())) return today;
  return isBefore(parsedEnd, today) ? parsedEnd : today;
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
    const anchor = startOfDay(parseISO(sorted[0].date));
    const template = sorted[sorted.length - 1];
    const latestDate = startOfDay(parseISO(template.date));
    if (Number.isNaN(anchor.getTime()) || Number.isNaN(latestDate.getTime())) {
      continue;
    }

    const freq = template.recurrenceFrequency!;
    const upperBound = effectiveUpperBound(today, template.recurrenceEndDate);
    const existingDates = new Set(sorted.map((e) => e.date));

    let generatedForSeries = 0;
    // Scan from anchor to preserve original day-of-month (e.g. Jan 31 -> Feb 28 -> Mar 31)
    for (let step = 1; step <= 520 && generatedForSeries < 36; step++) {
      const cursor = advanceDate(anchor, freq, step);
      if (isAfter(cursor, upperBound)) break;
      // Only generate dates strictly after the latest existing occurrence
      if (!isAfter(cursor, latestDate)) continue;

      const dateStr = format(cursor, "yyyy-MM-dd");
      if (existingDates.has(dateStr)) continue;

      const now = new Date().toISOString();
      const { receiptDataUrl: _omittedReceipt, ...baseTemplate } = template;
      void _omittedReceipt;

      generated.push({
        ...baseTemplate,
        id: generateId(),
        seriesId,
        date: dateStr,
        createdAt: now,
        updatedAt: now,
        notes: buildGeneratedNotes(template.notes),
      });
      existingDates.add(dateStr);
      generatedForSeries += 1;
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
  const bySeries = new Map<string, Expense[]>();

  for (const e of expenses) {
    if (!e.isRecurring || !e.recurrenceFrequency) continue;
    const sid = e.seriesId ?? e.id;
    const list = bySeries.get(sid) ?? [];
    list.push(e);
    bySeries.set(sid, list);
  }

  const upcoming: { expense: Expense; nextDate: string }[] = [];

  for (const series of bySeries.values()) {
    const sorted = [...series].sort((a, b) => a.date.localeCompare(b.date));
    const anchor = startOfDay(parseISO(sorted[0].date));
    const latest = sorted[sorted.length - 1];
    if (Number.isNaN(anchor.getTime())) continue;

    const seriesEnd = latest.recurrenceEndDate
      ? startOfDay(parseISO(latest.recurrenceEndDate))
      : null;
    const effectiveEnd =
      seriesEnd && !Number.isNaN(seriesEnd.getTime()) && isBefore(seriesEnd, end)
        ? seriesEnd
        : end;

    const freq = latest.recurrenceFrequency!;
    for (let step = 1; step <= 520; step++) {
      const cursor = advanceDate(anchor, freq, step);
      if (isBefore(cursor, start)) continue;
      if (isAfter(cursor, effectiveEnd)) break;
      upcoming.push({
        expense: latest,
        nextDate: format(cursor, "yyyy-MM-dd"),
      });
      break;
    }
  }

  return upcoming.sort((a, b) => a.nextDate.localeCompare(b.nextDate));
}
