"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import {
  expenseSchema,
  type ExpenseFormInput,
  type ExpenseSchema,
} from "@/lib/validations";
import { CATEGORIES, PAYMENT_METHODS } from "@/lib/constants";
import { useExpenseStore } from "@/store/useExpenseStore";
import type { Expense } from "@/types/expense";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface ExpenseFormProps {
  expense?: Expense | null;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function ExpenseForm({ expense, onSuccess, onCancel }: ExpenseFormProps) {
  const addExpense = useExpenseStore((s) => s.addExpense);
  const updateExpense = useExpenseStore((s) => s.updateExpense);
  const isEditing = Boolean(expense);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ExpenseFormInput, unknown, ExpenseSchema>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      amount: expense?.amount ?? ("" as unknown as number),
      category: expense?.category ?? "food",
      description: expense?.description ?? "",
      date: expense?.date ?? format(new Date(), "yyyy-MM-dd"),
      paymentMethod: expense?.paymentMethod ?? "debit_card",
      notes: expense?.notes ?? "",
      isRecurring: expense?.isRecurring ?? false,
      recurrenceFrequency: expense?.recurrenceFrequency ?? "monthly",
    },
  });

  const isRecurring = watch("isRecurring");

  const onSubmit = (values: ExpenseSchema) => {
    const payload = {
      ...values,
      notes: values.notes || undefined,
      isRecurring: values.isRecurring || false,
      recurrenceFrequency: values.isRecurring
        ? values.recurrenceFrequency
        : undefined,
    };

    if (isEditing && expense) {
      updateExpense(expense.id, payload);
    } else {
      addExpense(payload);
    }
    onSuccess?.();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="amount">
            Amount <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
              $
            </span>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              className="pl-7"
              aria-invalid={!!errors.amount}
              aria-describedby={errors.amount ? "amount-error" : undefined}
              {...register("amount")}
            />
          </div>
          {errors.amount && (
            <p id="amount-error" className="text-xs text-destructive" role="alert">
              {errors.amount.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="date">
            Date <span className="text-destructive">*</span>
          </Label>
          <Input
            id="date"
            type="date"
            aria-invalid={!!errors.date}
            {...register("date")}
          />
          {errors.date && (
            <p className="text-xs text-destructive" role="alert">
              {errors.date.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">
          Description <span className="text-destructive">*</span>
        </Label>
        <Input
          id="description"
          placeholder="e.g. Grocery shopping"
          aria-invalid={!!errors.description}
          {...register("description")}
        />
        {errors.description && (
          <p className="text-xs text-destructive" role="alert">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="category">
            Category <span className="text-destructive">*</span>
          </Label>
          <Select id="category" {...register("category")}>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </Select>
          {errors.category && (
            <p className="text-xs text-destructive" role="alert">
              {errors.category.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="paymentMethod">
            Payment method <span className="text-destructive">*</span>
          </Label>
          <Select id="paymentMethod" {...register("paymentMethod")}>
            {PAYMENT_METHODS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          placeholder="Optional notes…"
          rows={3}
          {...register("notes")}
        />
        {errors.notes && (
          <p className="text-xs text-destructive" role="alert">
            {errors.notes.message}
          </p>
        )}
      </div>

      <div className="rounded-lg border border-border bg-muted/40 p-4 space-y-3">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-input text-primary focus:ring-ring"
            {...register("isRecurring")}
          />
          <div>
            <span className="text-sm font-medium">Recurring expense</span>
            <p className="text-xs text-muted-foreground">
              Mark subscriptions or regular bills
            </p>
          </div>
        </label>
        {isRecurring && (
          <div className="space-y-2 pl-7">
            <Label htmlFor="recurrenceFrequency">Frequency</Label>
            <Select id="recurrenceFrequency" {...register("recurrenceFrequency")}>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </Select>
          </div>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end pt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isEditing ? "Save changes" : "Add expense"}
        </Button>
      </div>
    </form>
  );
}
