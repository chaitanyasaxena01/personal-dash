"use client";

import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Info,
  Store,
  TrendingUp,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/currency";
import type { CurrencyCode, SummaryStats } from "@/types/expense";
import { cn } from "@/lib/utils";
import { getUpcomingRecurring } from "@/lib/recurring";
import type { Expense } from "@/types/expense";
import { formatDate } from "@/lib/utils";

interface InsightsPanelProps {
  summary: SummaryStats;
  expenses: Expense[];
  baseCurrency: CurrencyCode;
}

export function InsightsPanel({
  summary,
  expenses,
  baseCurrency,
}: InsightsPanelProps) {
  const mom = summary.monthOverMonthChange;
  const upcoming = getUpcomingRecurring(expenses);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Month over month
          </CardTitle>
          <CardDescription>This month vs last month</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs text-muted-foreground">This month</p>
              <p className="text-xl font-bold tabular-nums">
                {formatCurrency(summary.thisMonth, baseCurrency)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Last month</p>
              <p className="text-sm font-medium tabular-nums">
                {formatCurrency(summary.previousMonth, baseCurrency)}
              </p>
            </div>
          </div>
          {mom === null ? (
            <p className="text-sm text-muted-foreground">
              Not enough history for comparison
            </p>
          ) : (
            <div
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-semibold",
                mom > 0
                  ? "bg-red-500/10 text-red-600 dark:text-red-400"
                  : mom < 0
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "bg-muted text-muted-foreground"
              )}
            >
              {mom > 0 ? (
                <ArrowUpRight className="h-4 w-4" />
              ) : (
                <ArrowDownRight className="h-4 w-4" />
              )}
              {mom > 0 ? "+" : ""}
              {mom}% vs last month
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Store className="h-4 w-4 text-primary" />
            Top merchants
          </CardTitle>
          <CardDescription>Highest spend this month</CardDescription>
        </CardHeader>
        <CardContent>
          {summary.topMerchants.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No merchants yet this month
            </p>
          ) : (
            <ul className="space-y-2.5">
              {summary.topMerchants.map((m, i) => (
                <li
                  key={m.name}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-medium">
                      {i + 1}
                    </span>
                    <span className="truncate font-medium">{m.name}</span>
                    <Badge variant="outline" className="shrink-0">
                      {m.count}×
                    </Badge>
                  </span>
                  <span className="shrink-0 tabular-nums font-semibold">
                    {formatCurrency(m.amount, baseCurrency)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            Budget alerts
          </CardTitle>
          <CardDescription>Warnings at 80%+ of limits</CardDescription>
        </CardHeader>
        <CardContent>
          {summary.budgetAlerts.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center flex items-center justify-center gap-2">
              <Info className="h-4 w-4" />
              All budgets look healthy
            </p>
          ) : (
            <ul className="space-y-2">
              {summary.budgetAlerts.map((a) => (
                <li
                  key={a.id}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-sm",
                    a.severity === "danger" &&
                      "border-red-500/30 bg-red-500/5",
                    a.severity === "warning" &&
                      "border-amber-500/30 bg-amber-500/5",
                    a.severity === "info" && "border-sky-500/30 bg-sky-500/5"
                  )}
                >
                  <p className="font-medium">{a.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {a.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {upcoming.length > 0 && (
        <Card className="lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Upcoming recurring</CardTitle>
            <CardDescription>
              Next due dates for subscriptions & bills (auto-generated when due)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {upcoming.map((u) => (
                <div
                  key={`${u.expense.seriesId ?? u.expense.id}-${u.nextDate}`}
                  className="rounded-lg border border-border px-3 py-2 text-sm"
                >
                  <span className="font-medium">{u.expense.description}</span>
                  <span className="text-muted-foreground">
                    {" "}
                    · due {formatDate(u.nextDate)} ·{" "}
                    {formatCurrency(u.expense.amountInBase, baseCurrency)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
