import {
  format,
  parseISO,
  startOfMonth,
  endOfMonth,
  isWithinInterval,
  subDays,
  subMonths,
  eachDayOfInterval,
  eachMonthOfInterval,
  startOfDay,
} from "date-fns";
import { CATEGORY_MAP } from "./constants";
import { getBudgetUsagePercent } from "./utils-core";
import type {
  Budget,
  BudgetAlert,
  Expense,
  ExpenseCategory,
  SummaryStats,
} from "@/types/expense";

export function computeSummary(
  expenses: Expense[],
  overallBudget: number,
  budget?: Budget,
  now: Date = new Date()
): SummaryStats {
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const prevStart = startOfMonth(subMonths(now, 1));
  const prevEnd = endOfMonth(subMonths(now, 1));

  const totalSpent = expenses.reduce((sum, e) => sum + e.amountInBase, 0);

  const thisMonthExpenses = expenses.filter((e) => {
    const d = parseISO(e.date);
    return isWithinInterval(d, { start: monthStart, end: monthEnd });
  });
  const thisMonth = thisMonthExpenses.reduce((sum, e) => sum + e.amountInBase, 0);

  const prevMonthExpenses = expenses.filter((e) => {
    const d = parseISO(e.date);
    return isWithinInterval(d, { start: prevStart, end: prevEnd });
  });
  const previousMonth = prevMonthExpenses.reduce(
    (sum, e) => sum + e.amountInBase,
    0
  );

  const monthOverMonthChange =
    previousMonth === 0
      ? thisMonth > 0
        ? 100
        : null
      : Math.round(((thisMonth - previousMonth) / previousMonth) * 1000) / 10;

  const averageExpense =
    expenses.length > 0 ? totalSpent / expenses.length : 0;

  const remainingBudget = overallBudget - thisMonth;

  const categoryMap = new Map<
    ExpenseCategory,
    { amount: number; count: number }
  >();
  for (const e of thisMonthExpenses) {
    const prev = categoryMap.get(e.category) ?? { amount: 0, count: 0 };
    categoryMap.set(e.category, {
      amount: prev.amount + e.amountInBase,
      count: prev.count + 1,
    });
  }
  const categoryBreakdown = Array.from(categoryMap.entries())
    .map(([category, data]) => ({ category, ...data }))
    .sort((a, b) => b.amount - a.amount);

  const sixMonthsAgo = startOfMonth(subMonths(now, 5));
  const months = eachMonthOfInterval({ start: sixMonthsAgo, end: monthStart });
  const monthlySpending = months.map((month) => {
    const start = startOfMonth(month);
    const end = endOfMonth(month);
    const amount = expenses
      .filter((e) => isWithinInterval(parseISO(e.date), { start, end }))
      .reduce((sum, e) => sum + e.amountInBase, 0);
    return {
      month: format(month, "MMM yyyy"),
      amount: Math.round(amount * 100) / 100,
    };
  });

  const today = startOfDay(now);
  const thirtyDaysAgo = subDays(today, 29);
  const days = eachDayOfInterval({
    start: thirtyDaysAgo,
    end: today,
  });
  const dailyMap = new Map<string, number>();
  for (const day of days) {
    dailyMap.set(format(day, "yyyy-MM-dd"), 0);
  }
  for (const e of expenses) {
    if (dailyMap.has(e.date)) {
      dailyMap.set(e.date, (dailyMap.get(e.date) ?? 0) + e.amountInBase);
    }
  }
  const dailyTrend = Array.from(dailyMap.entries()).map(([date, amount]) => ({
    date,
    amount: Math.round(amount * 100) / 100,
  }));

  // Top merchants by description (this month)
  const merchantMap = new Map<string, { amount: number; count: number }>();
  for (const e of thisMonthExpenses) {
    const name = e.description.trim();
    const prev = merchantMap.get(name) ?? { amount: 0, count: 0 };
    merchantMap.set(name, {
      amount: prev.amount + e.amountInBase,
      count: prev.count + 1,
    });
  }
  const topMerchants = Array.from(merchantMap.entries())
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  const budgetAlerts = buildBudgetAlerts(
    thisMonth,
    overallBudget,
    categoryMap,
    budget
  );

  return {
    totalSpent: Math.round(totalSpent * 100) / 100,
    thisMonth: Math.round(thisMonth * 100) / 100,
    averageExpense: Math.round(averageExpense * 100) / 100,
    remainingBudget: Math.round(remainingBudget * 100) / 100,
    expenseCount: expenses.length,
    categoryBreakdown,
    monthlySpending,
    dailyTrend,
    previousMonth: Math.round(previousMonth * 100) / 100,
    monthOverMonthChange,
    topMerchants,
    budgetAlerts,
  };
}

function buildBudgetAlerts(
  thisMonth: number,
  overallBudget: number,
  categoryMap: Map<ExpenseCategory, { amount: number; count: number }>,
  budget?: Budget
): BudgetAlert[] {
  const alerts: BudgetAlert[] = [];
  const overallPct = getBudgetUsagePercent(thisMonth, overallBudget);

  if (overallPct >= 100) {
    alerts.push({
      id: "overall-danger",
      severity: "danger",
      title: "Over overall budget",
      message: `You've spent ${overallPct}% of your monthly budget.`,
      progress: overallPct,
    });
  } else if (overallPct >= 80) {
    alerts.push({
      id: "overall-warn",
      severity: "warning",
      title: "Approaching budget limit",
      message: `You've used ${overallPct}% of your monthly budget.`,
      progress: overallPct,
    });
  }

  if (budget) {
    for (const [category, data] of categoryMap) {
      const limit = budget.categories[category];
      if (!limit || limit <= 0) continue;
      const pct = getBudgetUsagePercent(data.amount, limit);
      if (pct >= 100) {
        alerts.push({
          id: `cat-${category}-danger`,
          severity: "danger",
          title: `${CATEGORY_MAP[category].label} over budget`,
          message: `Spent ${pct}% of the ${CATEGORY_MAP[category].label} limit this month.`,
          category,
          progress: pct,
        });
      } else if (pct >= 80) {
        alerts.push({
          id: `cat-${category}-warn`,
          severity: "warning",
          title: `${CATEGORY_MAP[category].label} at ${pct}%`,
          message: `You're close to your ${CATEGORY_MAP[category].label} budget.`,
          category,
          progress: pct,
        });
      }
    }
  }

  // Anomaly: category > 2x average of last 3 months would need more data;
  // simple signal: single category dominates > 50% of month
  for (const [category, data] of categoryMap) {
    if (thisMonth > 0 && data.amount / thisMonth >= 0.5 && data.amount > 100) {
      alerts.push({
        id: `dom-${category}`,
        severity: "info",
        title: `${CATEGORY_MAP[category].label} dominates spending`,
        message: `${Math.round((data.amount / thisMonth) * 100)}% of this month's spend is in ${CATEGORY_MAP[category].label}.`,
        category,
        progress: Math.round((data.amount / thisMonth) * 100),
      });
    }
  }

  return alerts.slice(0, 6);
}
