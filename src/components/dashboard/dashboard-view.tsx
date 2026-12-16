"use client";

import Link from "next/link";
import { ArrowRight, Download, Sparkles } from "lucide-react";
import { useExpenseStore } from "@/store/useExpenseStore";
import { SummaryCards } from "./summary-cards";
import { ExpenseCharts } from "./expense-charts";
import { BudgetProgress } from "./budget-progress";
import { InsightsPanel } from "./insights-panel";
import { ExpenseList } from "@/components/expenses/expense-list";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { downloadCsv, expensesToCsv, formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import { useMemo } from "react";

export function DashboardView() {
  const expenses = useExpenseStore((s) => s.expenses);
  const budget = useExpenseStore((s) => s.budget);
  const goals = useExpenseStore((s) => s.goals);
  const settings = useExpenseStore((s) => s.settings);
  const hydrated = useExpenseStore((s) => s.hydrated);
  const getSummary = useExpenseStore((s) => s.getSummary);
  const loadDemoData = useExpenseStore((s) => s.loadDemoData);

  const summary = useMemo(() => {
    void expenses;
    void budget;
    return getSummary();
  }, [expenses, budget, getSummary]);

  const handleExport = () => {
    const csv = expensesToCsv(expenses);
    downloadCsv(csv, `expenses-${format(new Date(), "yyyy-MM-dd")}.csv`);
  };

  const goalsOnTrack = goals.filter(
    (g) => g.targetAmount > 0 && g.currentAmount / g.targetAmount >= 0.5
  ).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Spending, budgets, insights · base currency{" "}
            <span className="font-medium text-foreground">
              {settings.baseCurrency}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {expenses.length === 0 && hydrated && (
            <Button variant="secondary" size="sm" onClick={loadDemoData}>
              <Sparkles className="h-4 w-4" />
              Load demo data
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={expenses.length === 0}
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      <SummaryCards summary={summary} loading={!hydrated} />

      {hydrated && (
        <InsightsPanel
          summary={summary}
          expenses={expenses}
          baseCurrency={settings.baseCurrency}
        />
      )}

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2 space-y-4">
          {hydrated ? (
            <ExpenseCharts summary={summary} />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="h-[360px] animate-pulse bg-muted/50" />
              <Card className="h-[360px] animate-pulse bg-muted/50" />
              <Card className="h-[360px] lg:col-span-2 animate-pulse bg-muted/50" />
            </div>
          )}
        </div>
        <div className="xl:col-span-1 space-y-4">
          {hydrated ? (
            <>
              <BudgetProgress />
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Goals snapshot</CardTitle>
                  <CardDescription>
                    {goals.length === 0
                      ? "No goals yet"
                      : `${goalsOnTrack} of ${goals.length} halfway+`}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {goals.slice(0, 3).map((g) => (
                    <div
                      key={g.id}
                      className="flex justify-between text-sm gap-2"
                    >
                      <span className="truncate">{g.name}</span>
                      <span className="tabular-nums text-muted-foreground shrink-0">
                        {formatCurrency(g.currentAmount, g.currency)} /{" "}
                        {formatCurrency(g.targetAmount, g.currency)}
                      </span>
                    </div>
                  ))}
                  <Link
                    href="/goals"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline pt-1"
                  >
                    Manage goals <ArrowRight className="h-3 w-3" />
                  </Link>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card className="h-full min-h-[360px] animate-pulse bg-muted/50" />
          )}
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Recent expenses</CardTitle>
            <CardDescription>Your latest transactions</CardDescription>
          </div>
          <Link
            href="/expenses"
            className="inline-flex h-8 items-center gap-1 rounded-md px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </CardHeader>
        <CardContent>
          {hydrated ? (
            <ExpenseList limit={6} />
          ) : (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse rounded-xl bg-muted"
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
