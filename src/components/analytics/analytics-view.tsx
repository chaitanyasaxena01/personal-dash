"use client";

import { useMemo } from "react";
import { useExpenseStore } from "@/store/useExpenseStore";
import { ExpenseCharts } from "@/components/dashboard/expense-charts";
import { InsightsPanel } from "@/components/dashboard/insights-panel";
import { CurrencySettings } from "@/components/settings/currency-settings";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency } from "@/lib/currency";
import { CATEGORY_MAP } from "@/lib/constants";

export function AnalyticsView() {
  const expenses = useExpenseStore((s) => s.expenses);
  const budget = useExpenseStore((s) => s.budget);
  const settings = useExpenseStore((s) => s.settings);
  const hydrated = useExpenseStore((s) => s.hydrated);
  const getSummary = useExpenseStore((s) => s.getSummary);

  const summary = useMemo(() => {
    void expenses;
    void budget;
    return getSummary();
  }, [expenses, budget, getSummary]);

  const byCurrency = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of expenses) {
      map.set(e.currency, (map.get(e.currency) ?? 0) + e.amount);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [expenses]);

  if (!hydrated) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="h-40 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Trends, merchants, budget health, and multi-currency breakdown
        </p>
      </div>

      <SummaryCards summary={summary} />
      <InsightsPanel
        summary={summary}
        expenses={expenses}
        baseCurrency={settings.baseCurrency}
      />
      <ExpenseCharts summary={summary} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Category detail (this month)</CardTitle>
            <CardDescription>Amounts in base currency</CardDescription>
          </CardHeader>
          <CardContent>
            {summary.categoryBreakdown.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                No category spend this month
              </p>
            ) : (
              <ul className="space-y-2">
                {summary.categoryBreakdown.map((c) => (
                  <li
                    key={c.category}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: CATEGORY_MAP[c.category].color,
                        }}
                      />
                      {CATEGORY_MAP[c.category].label}
                      <span className="text-muted-foreground">
                        ({c.count})
                      </span>
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatCurrency(c.amount, settings.baseCurrency)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Original currency totals</CardTitle>
            <CardDescription>
              Summed in each expense&apos;s native currency (not converted)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {byCurrency.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                No expenses
              </p>
            ) : (
              <ul className="space-y-2">
                {byCurrency.map(([code, amount]) => (
                  <li
                    key={code}
                    className="flex justify-between text-sm font-medium"
                  >
                    <span>{code}</span>
                    <span className="tabular-nums">
                      {formatCurrency(
                        amount,
                        code as Parameters<typeof formatCurrency>[1]
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <CurrencySettings />
    </div>
  );
}
