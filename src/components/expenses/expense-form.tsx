"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { ImagePlus, X } from "lucide-react";
import { useRef, useState } from "react";
import {
  expenseSchema,
  type ExpenseFormInput,
  type ExpenseSchema,
} from "@/lib/validations";
import { CATEGORIES, CURRENCIES, PAYMENT_METHODS } from "@/lib/constants";
import { useExpenseStore } from "@/store/useExpenseStore";
import { fileToReceiptDataUrl } from "@/lib/receipt";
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
  const baseCurrency = useExpenseStore((s) => s.settings.baseCurrency);
  const isEditing = Boolean(expense);
  const fileRef = useRef<HTMLInputElement>(null);
  const [receiptError, setReceiptError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ExpenseFormInput, unknown, ExpenseSchema>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      amount: expense?.amount ?? ("" as unknown as number),
      currency: expense?.currency ?? baseCurrency,
      category: expense?.category ?? "food",
      description: expense?.description ?? "",
      date: expense?.date ?? format(new Date(), "yyyy-MM-dd"),
      paymentMethod: expense?.paymentMethod ?? "debit_card",
      notes: expense?.notes ?? "",
      isRecurring: expense?.isRecurring ?? false,
      recurrenceFrequency: expense?.recurrenceFrequency ?? "monthly",
      receiptDataUrl: expense?.receiptDataUrl ?? "",
    },
  });

  const isRecurring = watch("isRecurring");
  const receiptDataUrl = watch("receiptDataUrl");

  const onSubmit = (values: ExpenseSchema) => {
    const payload = {
      ...values,
      notes: values.notes || undefined,
      isRecurring: values.isRecurring || false,
      recurrenceFrequency: values.isRecurring
        ? values.recurrenceFrequency
        : undefined,
      receiptDataUrl: values.receiptDataUrl || undefined,
    };

    if (isEditing && expense) {
      updateExpense(expense.id, payload);
    } else {
      addExpense(payload);
    }
    onSuccess?.();
  };

  const onReceiptChange = async (file: File | null) => {
    setReceiptError(null);
    if (!file) {
      setValue("receiptDataUrl", "");
      return;
    }
    try {
      const dataUrl = await fileToReceiptDataUrl(file);
      setValue("receiptDataUrl", dataUrl, { shouldDirty: true });
    } catch (e) {
      setReceiptError(e instanceof Error ? e.message : "Upload failed");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="amount">
            Amount <span className="text-destructive">*</span>
          </Label>
          <Input
            id="amount"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            aria-invalid={!!errors.amount}
            {...register("amount")}
          />
          {errors.amount && (
            <p className="text-xs text-destructive" role="alert">
              {errors.amount.message}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="currency">Currency</Label>
          <Select id="currency" {...register("currency")}>
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="date">
            Date <span className="text-destructive">*</span>
          </Label>
          <Input id="date" type="date" {...register("date")} />
          {errors.date && (
            <p className="text-xs text-destructive">{errors.date.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="paymentMethod">Payment method</Label>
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
        <Label htmlFor="description">
          Description <span className="text-destructive">*</span>
        </Label>
        <Input
          id="description"
          placeholder="e.g. Grocery shopping"
          {...register("description")}
        />
        {errors.description && (
          <p className="text-xs text-destructive">{errors.description.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <Select id="category" {...register("category")}>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" placeholder="Optional notes…" rows={2} {...register("notes")} />
      </div>

      {/* Receipt upload */}
      <div className="space-y-2">
        <Label>Receipt photo</Label>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => onReceiptChange(e.target.files?.[0] ?? null)}
        />
        {receiptDataUrl ? (
          <div className="relative inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={receiptDataUrl}
              alt="Receipt preview"
              className="h-28 w-auto rounded-lg border border-border object-cover"
            />
            <Button
              type="button"
              size="icon"
              variant="destructive"
              className="absolute -right-2 -top-2 h-7 w-7"
              onClick={() => {
                setValue("receiptDataUrl", "");
                if (fileRef.current) fileRef.current.value = "";
              }}
              aria-label="Remove receipt"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileRef.current?.click()}
          >
            <ImagePlus className="h-4 w-4" />
            Upload receipt
          </Button>
        )}
        {receiptError && (
          <p className="text-xs text-destructive">{receiptError}</p>
        )}
        <p className="text-xs text-muted-foreground">
          Images are compressed client-side for local storage
        </p>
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
              Auto-creates future instances when they become due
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
