"use client";

import { useMemo } from "react";
import { parseISO, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useExpenseStore } from "@/store/useExpenseStore";
import { CATEGORIES, CATEGORY_MAP } from "@/lib/constants";
import { formatCurrency, getBudgetUsagePercent } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function BudgetProgress() {
  const expenses = useExpenseStore((s) => s.expenses);
  const budget = useExpenseStore((s) => s.budget);
  const baseCurrency = useExpenseStore((s) => s.settings.baseCurrency);

  const { overallSpent, byCategory } = useMemo(() => {
    const now = new Date();
    const start = startOfMonth(now);
    const end = endOfMonth(now);
    const monthExpenses = expenses.filter((e) =>
      isWithinInterval(parseISO(e.date), { start, end })
    );

    const overallSpent = monthExpenses.reduce((s, e) => s + e.amountInBase, 0);
    const byCategory = CATEGORIES.map((c) => {
      const spent = monthExpenses
        .filter((e) => e.category === c.value)
        .reduce((s, e) => s + e.amountInBase, 0);
      const limit = budget.categories[c.value] ?? 0;
      return {
        category: c.value,
        spent,
        limit,
        pct: getBudgetUsagePercent(spent, limit),
      };
    }).filter((c) => c.limit > 0 || c.spent > 0);

    return { overallSpent, byCategory };
  }, [expenses, budget]);

  const overallPct = getBudgetUsagePercent(overallSpent, budget.overall);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Budget progress</CardTitle>
        <CardDescription>
          Monthly budgets vs actual spending
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-sm font-medium">Overall monthly budget</p>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(overallSpent, baseCurrency)} of{" "}
                {formatCurrency(budget.overall, baseCurrency)}
              </p>
            </div>
            <p
              className={cn(
                "text-sm font-semibold tabular-nums",
                overallPct >= 100
                  ? "text-destructive"
                  : overallPct >= 80
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-emerald-600 dark:text-emerald-400"
              )}
            >
              {overallPct}%
            </p>
          </div>
          <Progress
            value={overallPct}
            aria-label="Overall budget progress"
            indicatorClassName={
              overallPct >= 100
                ? "bg-destructive"
                : overallPct >= 80
                  ? "bg-amber-500"
                  : "bg-emerald-500"
            }
          />
        </div>

        <div className="space-y-4">
          {byCategory.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              Set category budgets on the Budget page
            </p>
          ) : (
            byCategory.map((item) => {
              const cat = CATEGORY_MAP[item.category];
              return (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="truncate font-medium">{cat.label}</span>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {formatCurrency(item.spent, baseCurrency)}
                      {item.limit > 0 && (
                        <> / {formatCurrency(item.limit, baseCurrency)}</>
                      )}
                    </span>
                  </div>
                  <Progress
                    value={item.limit > 0 ? item.pct : 0}
                    aria-label={`${cat.label} budget progress`}
                    indicatorClassName={
                      item.pct >= 100
                        ? "bg-destructive"
                        : item.pct >= 80
                          ? "bg-amber-500"
                          : undefined
                    }
                    className="h-1.5"
                  />
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
