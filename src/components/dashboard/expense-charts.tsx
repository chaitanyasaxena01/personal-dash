"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CATEGORY_MAP, CURRENCY_MAP } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { CurrencyCode, SummaryStats } from "@/types/expense";
import { useTheme } from "next-themes";
import { useMemo } from "react";
import { useExpenseStore } from "@/store/useExpenseStore";

interface ExpenseChartsProps {
  summary: SummaryStats;
}

function ChartTooltip({
  active,
  payload,
  label,
  labelFormatter,
  currency,
}: {
  active?: boolean;
  payload?: { value: number; name: string; color?: string }[];
  label?: string;
  labelFormatter?: (label: string) => string;
  currency: CurrencyCode;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-lg text-sm">
      {label && (
        <p className="mb-1 font-medium">
          {labelFormatter ? labelFormatter(label) : label}
        </p>
      )}
      {payload.map((p) => (
        <p key={p.name} className="text-muted-foreground">
          <span
            className="mr-1.5 inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: p.color }}
          />
          {p.name}:{" "}
          <span className="font-medium text-foreground">
            {formatCurrency(p.value, currency)}
          </span>
        </p>
      ))}
    </div>
  );
}

export function ExpenseCharts({ summary }: ExpenseChartsProps) {
  const { resolvedTheme } = useTheme();
  const baseCurrency = useExpenseStore((s) => s.settings.baseCurrency);
  const currencySymbol = CURRENCY_MAP[baseCurrency]?.symbol ?? "$";
  const isDark = resolvedTheme === "dark";
  const gridColor = isDark ? "#334155" : "#e2e8f0";
  const tickColor = isDark ? "#94a3b8" : "#64748b";

  const pieData = useMemo(
    () =>
      summary.categoryBreakdown.map((c) => ({
        name: CATEGORY_MAP[c.category].label,
        value: c.amount,
        color: CATEGORY_MAP[c.category].color,
      })),
    [summary.categoryBreakdown]
  );

  const emptyPie = pieData.length === 0;
  const emptyBar = summary.monthlySpending.every((m) => m.amount === 0);
  const emptyLine = summary.dailyTrend.every((d) => d.amount === 0);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle>Spending by category</CardTitle>
          <CardDescription>This month&apos;s breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          {emptyPie ? (
            <EmptyChart message="No spending this month yet" />
          ) : (
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    strokeWidth={0}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip currency={baseCurrency} />} />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    formatter={(value) => (
                      <span className="text-xs text-muted-foreground">
                        {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle>Monthly spending</CardTitle>
          <CardDescription>Last 6 months</CardDescription>
        </CardHeader>
        <CardContent>
          {emptyBar ? (
            <EmptyChart message="Not enough history for monthly chart" />
          ) : (
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.monthlySpending} margin={{ left: 0, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: tickColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: tickColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${currencySymbol}${v}`}
                    width={48}
                  />
                  <Tooltip content={<ChartTooltip currency={baseCurrency} />} />
                  <Bar
                    dataKey="amount"
                    name="Spent"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Spending trend</CardTitle>
          <CardDescription>Daily totals over the last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          {emptyLine ? (
            <EmptyChart message="No recent daily activity" />
          ) : (
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={summary.dailyTrend} margin={{ left: 0, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: tickColor, fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => formatDate(v, "MMM d")}
                    interval="preserveStartEnd"
                    minTickGap={40}
                  />
                  <YAxis
                    tick={{ fill: tickColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${currencySymbol}${v}`}
                    width={48}
                  />
                  <Tooltip
                    content={
                      <ChartTooltip
                        currency={baseCurrency}
                        labelFormatter={(l) => formatDate(l, "MMM d, yyyy")}
                      />
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    name="Spent"
                    stroke="#0ea5e9"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 4, fill: "#0ea5e9" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-[280px] items-center justify-center rounded-lg border border-dashed border-border bg-muted/30">
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
