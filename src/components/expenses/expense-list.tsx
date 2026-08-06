"use client";

import { Pencil, Trash2, RefreshCw, Receipt, ImageIcon } from "lucide-react";
import { useExpenseStore } from "@/store/useExpenseStore";
import { CATEGORY_MAP, PAYMENT_METHOD_MAP } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { triggerEditExpense } from "@/components/layout/app-shell";
import type { Expense } from "@/types/expense";
import { useMemo, useState } from "react";

interface ExpenseListProps {
  limit?: number;
  showEmptyAction?: boolean;
}

export function ExpenseList({
  limit,
  showEmptyAction = true,
}: ExpenseListProps) {
  const expenses = useExpenseStore((s) => s.expenses);
  const filters = useExpenseStore((s) => s.filters);
  const baseCurrency = useExpenseStore((s) => s.settings.baseCurrency);
  const getFilteredExpenses = useExpenseStore((s) => s.getFilteredExpenses);
  const deleteExpense = useExpenseStore((s) => s.deleteExpense);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);

  const filtered = useMemo(() => {
    void expenses;
    void filters;
    const list = getFilteredExpenses().sort(
      (a, b) =>
        b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
    );
    return limit ? list.slice(0, limit) : list;
  }, [expenses, filters, getFilteredExpenses, limit]);

  if (filtered.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
          <Receipt className="h-7 w-7 text-muted-foreground" />
        </div>
        <h3 className="text-base font-semibold">No expenses found</h3>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {expenses.length === 0
            ? "Start tracking by adding your first expense, or load demo data to explore the dashboard."
            : "Try adjusting your filters or search query."}
        </p>
        {showEmptyAction && expenses.length === 0 && (
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button
              size="sm"
              onClick={() =>
                window.dispatchEvent(new CustomEvent("expense:add"))
              }
            >
              Add expense
            </Button>
            <LoadDemoButton />
          </div>
        )}
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-2" role="list" aria-label="Expense list">
        <div className="hidden md:grid md:grid-cols-[1fr_120px_100px_130px_100px] gap-3 px-4 py-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          <span>Description</span>
          <span>Category</span>
          <span>Date</span>
          <span className="text-right">Amount</span>
          <span className="text-right">Actions</span>
        </div>

        {filtered.map((expense) => (
          <ExpenseRow
            key={expense.id}
            expense={expense}
            baseCurrency={baseCurrency}
            confirmId={confirmId}
            setConfirmId={setConfirmId}
            onDelete={() => {
              deleteExpense(expense.id);
              setConfirmId(null);
            }}
            onEdit={() => triggerEditExpense(expense)}
            onReceipt={() =>
              expense.receiptDataUrl &&
              setReceiptPreview(expense.receiptDataUrl)
            }
          />
        ))}
      </div>

      <Modal
        open={!!receiptPreview}
        onClose={() => setReceiptPreview(null)}
        title="Receipt"
        description="Attached expense receipt"
      >
        {receiptPreview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={receiptPreview}
            alt="Receipt"
            className="mx-auto max-h-[70vh] w-auto rounded-lg border border-border"
          />
        )}
      </Modal>
    </>
  );
}

function ExpenseRow({
  expense,
  baseCurrency,
  confirmId,
  setConfirmId,
  onDelete,
  onEdit,
  onReceipt,
}: {
  expense: Expense;
  baseCurrency: string;
  confirmId: string | null;
  setConfirmId: (id: string | null) => void;
  onDelete: () => void;
  onEdit: () => void;
  onReceipt: () => void;
}) {
  const cat = CATEGORY_MAP[expense.category];
  const isConfirming = confirmId === expense.id;
  const showConverted =
    expense.currency !== baseCurrency;

  return (
    <div
      role="listitem"
      className="group rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:bg-accent/40 md:grid md:grid-cols-[1fr_120px_100px_130px_100px] md:items-center md:gap-3"
    >
      <div className="flex items-start gap-3 min-w-0">
        <div
          className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: cat.color }}
          aria-hidden
        />
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-medium text-sm truncate">{expense.description}</p>
            {expense.isRecurring && (
              <Badge variant="secondary" className="gap-1 shrink-0">
                <RefreshCw className="h-3 w-3" />
                {expense.recurrenceFrequency}
              </Badge>
            )}
            {expense.receiptDataUrl && (
              <button
                type="button"
                onClick={onReceipt}
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                <ImageIcon className="h-3 w-3" />
                Receipt
              </button>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {PAYMENT_METHOD_MAP[expense.paymentMethod].label}
            {expense.notes ? ` · ${expense.notes}` : ""}
          </p>
        </div>
      </div>

      <div className="mt-2 md:mt-0 pl-5 md:pl-0">
        <Badge
          variant="outline"
          className="text-xs"
          style={{
            borderColor: `${cat.color}40`,
            color: cat.color,
            backgroundColor: `${cat.color}12`,
          }}
        >
          {cat.label}
        </Badge>
      </div>

      <p className="mt-1 md:mt-0 pl-5 md:pl-0 text-sm text-muted-foreground">
        {formatDate(expense.date)}
      </p>

      <div className="mt-1 md:mt-0 pl-5 md:pl-0 text-right">
        <p className="text-sm font-semibold tabular-nums">
          {formatCurrency(expense.amount, expense.currency)}
        </p>
        {showConverted && (
          <p className="text-[10px] text-muted-foreground tabular-nums">
            ≈ {formatCurrency(expense.amountInBase, baseCurrency as never)}
          </p>
        )}
      </div>

      <div className="mt-2 md:mt-0 flex items-center gap-1 md:justify-end pl-5 md:pl-0">
        {isConfirming ? (
          <>
            <Button size="sm" variant="destructive" onClick={onDelete}>
              Delete
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirmId(null)}>
              Cancel
            </Button>
          </>
        ) : (
          <>
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8"
              onClick={onEdit}
              aria-label={`Edit ${expense.description}`}
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => setConfirmId(expense.id)}
              aria-label={`Delete ${expense.description}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

function LoadDemoButton() {
  const loadDemoData = useExpenseStore((s) => s.loadDemoData);
  return (
    <Button size="sm" variant="outline" onClick={loadDemoData}>
      Load demo data
    </Button>
  );
}
