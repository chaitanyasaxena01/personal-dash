"use client";

import { Download, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { useExpenseStore } from "@/store/useExpenseStore";
import { ExpenseFilters } from "./expense-filters";
import { ExpenseList } from "./expense-list";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { downloadCsv, expensesToCsv, formatCurrency } from "@/lib/utils";
import { Modal } from "@/components/ui/modal";

export function ExpensesView() {
  const expenses = useExpenseStore((s) => s.expenses);
  const filters = useExpenseStore((s) => s.filters);
  const baseCurrency = useExpenseStore((s) => s.settings.baseCurrency);
  const hydrated = useExpenseStore((s) => s.hydrated);
  const getFilteredExpenses = useExpenseStore((s) => s.getFilteredExpenses);
  const clearAllExpenses = useExpenseStore((s) => s.clearAllExpenses);
  const loadDemoData = useExpenseStore((s) => s.loadDemoData);
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    void expenses;
    void filters;
    return getFilteredExpenses();
  }, [expenses, filters, getFilteredExpenses]);

  const filteredTotal = useMemo(
    () => filtered.reduce((s, e) => s + e.amountInBase, 0),
    [filtered]
  );

  const handleExport = () => {
    const csv = expensesToCsv(filtered);
    downloadCsv(csv, `expenses-${format(new Date(), "yyyy-MM-dd")}.csv`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Expenses
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Search, filter, and manage all transactions
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {expenses.length === 0 && hydrated && (
            <Button variant="secondary" size="sm" onClick={loadDemoData}>
              Load demo data
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={filtered.length === 0}
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button
            size="sm"
            onClick={() => window.dispatchEvent(new CustomEvent("expense:add"))}
          >
            <Plus className="h-4 w-4" />
            Add expense
          </Button>
        </div>
      </div>

      <ExpenseFilters />

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-muted-foreground">
          Showing{" "}
          <span className="font-medium text-foreground">{filtered.length}</span>{" "}
          of{" "}
          <span className="font-medium text-foreground">{expenses.length}</span>{" "}
          expenses
          {filtered.length > 0 && (
            <>
              {" "}
              · Total{" "}
              <span className="font-semibold text-foreground tabular-nums">
                {formatCurrency(filteredTotal, baseCurrency)}
              </span>
            </>
          )}
        </p>
        {expenses.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:text-destructive"
            onClick={() => setConfirmClear(true)}
          >
            <Trash2 className="h-4 w-4" />
            Clear all
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">All expenses</CardTitle>
          <CardDescription>
            Click edit or delete on any row · Press{" "}
            <kbd className="rounded border border-border bg-muted px-1 font-mono text-[10px]">
              N
            </kbd>{" "}
            to add
          </CardDescription>
        </CardHeader>
        <CardContent>
          {hydrated ? (
            <ExpenseList />
          ) : (
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse rounded-xl bg-muted"
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear all expenses?"
        description="This permanently removes every expense from local storage. This cannot be undone."
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={() => setConfirmClear(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              clearAllExpenses();
              setConfirmClear(false);
            }}
          >
            Yes, clear all
          </Button>
        </div>
      </Modal>
    </div>
  );
}
