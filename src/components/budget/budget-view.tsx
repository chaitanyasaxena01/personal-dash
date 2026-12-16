"use client";

import { useMemo } from "react";
import { parseISO, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { useExpenseStore } from "@/store/useExpenseStore";
import { CATEGORIES, CATEGORY_MAP, CURRENCY_MAP } from "@/lib/constants";
import { formatCurrency, getBudgetUsagePercent, cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CurrencySettings } from "@/components/settings/currency-settings";
import type { ExpenseCategory } from "@/types/expense";

export function BudgetView() {
  const expenses = useExpenseStore((s) => s.expenses);
  const budget = useExpenseStore((s) => s.budget);
  const baseCurrency = useExpenseStore((s) => s.settings.baseCurrency);
  const setOverallBudget = useExpenseStore((s) => s.setOverallBudget);
  const setCategoryBudget = useExpenseStore((s) => s.setCategoryBudget);
  const hydrated = useExpenseStore((s) => s.hydrated);
  const currencySymbol = CURRENCY_MAP[baseCurrency]?.symbol ?? "$";

  const monthSpent = useMemo(() => {
    const now = new Date();
    const start = startOfMonth(now);
    const end = endOfMonth(now);
    const monthExpenses = expenses.filter((e) =>
      isWithinInterval(parseISO(e.date), { start, end })
    );
    const overall = monthExpenses.reduce((s, e) => s + e.amountInBase, 0);
    const byCat = {} as Record<ExpenseCategory, number>;
    for (const c of CATEGORIES) byCat[c.value] = 0;
    for (const e of monthExpenses) {
      byCat[e.category] = (byCat[e.category] ?? 0) + e.amountInBase;
    }
    return { overall, byCat };
  }, [expenses]);

  const overallPct = getBudgetUsagePercent(monthSpent.overall, budget.overall);
  const categorySum = Object.values(budget.categories).reduce(
    (s, v) => s + (v ?? 0),
    0
  );

  if (!hydrated) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="h-40 animate-pulse rounded-xl bg-muted" />
        <div className="h-96 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Budget
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Set monthly limits and track progress per category
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Overall monthly budget</CardTitle>
          <CardDescription>
            Cap for total spending this calendar month
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-xs space-y-2">
            <Label htmlFor="overall-budget">
              Budget amount ({currencySymbol})
            </Label>
            <Input
              id="overall-budget"
              type="number"
              min="0"
              step="50"
              value={budget.overall}
              onChange={(e) =>
                setOverallBudget(Math.max(0, Number(e.target.value) || 0))
              }
            />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Spent {formatCurrency(monthSpent.overall, baseCurrency)} of{" "}
                {formatCurrency(budget.overall, baseCurrency)}
              </span>
              <span
                className={cn(
                  "font-semibold tabular-nums",
                  overallPct >= 100
                    ? "text-destructive"
                    : overallPct >= 80
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-emerald-600 dark:text-emerald-400"
                )}
              >
                {overallPct}%
              </span>
            </div>
            <Progress
              value={overallPct}
              aria-label="Overall budget"
              indicatorClassName={
                overallPct >= 100
                  ? "bg-destructive"
                  : overallPct >= 80
                    ? "bg-amber-500"
                    : "bg-emerald-500"
              }
            />
            <p className="text-xs text-muted-foreground">
              Remaining:{" "}
              <span
                className={cn(
                  "font-medium",
                  budget.overall - monthSpent.overall < 0 && "text-destructive"
                )}
              >
                {formatCurrency(budget.overall - monthSpent.overall, baseCurrency)}
              </span>
            </p>
          </div>
        </CardContent>
      </Card>

      <CurrencySettings />

      <Card>
        <CardHeader>
          <CardTitle>Category budgets</CardTitle>
          <CardDescription>
            Category limits sum to {formatCurrency(categorySum, baseCurrency)}
            {categorySum > budget.overall && (
              <span className="text-amber-600 dark:text-amber-400">
                {" "}
                (above overall budget)
              </span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            {CATEGORIES.map((c) => {
              const limit = budget.categories[c.value] ?? 0;
              const spent = monthSpent.byCat[c.value] ?? 0;
              const pct = getBudgetUsagePercent(spent, limit);
              return (
                <div
                  key={c.value}
                  className="rounded-xl border border-border p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: c.color }}
                      />
                      <span className="text-sm font-medium">{c.label}</span>
                    </div>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {formatCurrency(spent, baseCurrency)} spent
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor={`budget-${c.value}`}
                      className="text-xs text-muted-foreground"
                    >
                      Monthly limit
                    </Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                        {currencySymbol}
                      </span>
                      <Input
                        id={`budget-${c.value}`}
                        type="number"
                        min="0"
                        step="10"
                        className="pl-8"
                        value={limit}
                        onChange={(e) =>
                          setCategoryBudget(
                            c.value,
                            Math.max(0, Number(e.target.value) || 0)
                          )
                        }
                      />
                    </div>
                  </div>
                  {limit > 0 && (
                    <>
                      <Progress
                        value={pct}
                        className="h-1.5"
                        aria-label={`${CATEGORY_MAP[c.value].label} progress`}
                        indicatorClassName={
                          pct >= 100
                            ? "bg-destructive"
                            : pct >= 80
                              ? "bg-amber-500"
                              : undefined
                        }
                      />
                      <p className="text-xs text-muted-foreground text-right">
                        {pct}% used
                      </p>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
