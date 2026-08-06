"use client";

import {
  Wallet,
  CalendarDays,
  TrendingDown,
  PiggyBank,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, cn } from "@/lib/utils";
import type { SummaryStats } from "@/types/expense";
import { Skeleton } from "@/components/ui/skeleton";
import { useExpenseStore } from "@/store/useExpenseStore";

interface SummaryCardsProps {
  summary: SummaryStats;
  loading?: boolean;
}

const cards = [
  {
    key: "totalSpent" as const,
    label: "Total spent",
    icon: Wallet,
    accent: "from-violet-500/15 to-violet-500/5 text-violet-600 dark:text-violet-400",
    iconBg: "bg-violet-500/10",
  },
  {
    key: "thisMonth" as const,
    label: "This month",
    icon: CalendarDays,
    accent: "from-sky-500/15 to-sky-500/5 text-sky-600 dark:text-sky-400",
    iconBg: "bg-sky-500/10",
  },
  {
    key: "averageExpense" as const,
    label: "Average expense",
    icon: TrendingDown,
    accent: "from-amber-500/15 to-amber-500/5 text-amber-600 dark:text-amber-400",
    iconBg: "bg-amber-500/10",
  },
  {
    key: "remainingBudget" as const,
    label: "Remaining budget",
    icon: PiggyBank,
    accent: "from-emerald-500/15 to-emerald-500/5 text-emerald-600 dark:text-emerald-400",
    iconBg: "bg-emerald-500/10",
  },
];

export function SummaryCards({ summary, loading }: SummaryCardsProps) {
  const baseCurrency = useExpenseStore((s) => s.settings.baseCurrency);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-5 space-y-3">
              <Skeleton className="h-9 w-9 rounded-lg" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-7 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const value = summary[card.key];
        const isNegativeBudget =
          card.key === "remainingBudget" && value < 0;

        return (
          <Card
            key={card.key}
            className={cn(
              "overflow-hidden bg-gradient-to-br border-border/80 transition-shadow hover:shadow-md",
              card.accent
            )}
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-lg",
                    card.iconBg
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                {card.key === "thisMonth" && (
                  <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    {summary.expenseCount} total
                  </span>
                )}
              </div>
              <p className="mt-3 text-sm font-medium text-muted-foreground">
                {card.label}
              </p>
              <p
                className={cn(
                  "mt-1 text-2xl font-bold tracking-tight tabular-nums",
                  isNegativeBudget && "text-destructive"
                )}
              >
                {formatCurrency(value, baseCurrency)}
              </p>
              {isNegativeBudget && (
                <p className="mt-1 text-xs text-destructive font-medium">
                  Over budget this month
                </p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
