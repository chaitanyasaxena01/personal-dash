import { z } from "zod";

export const expenseSchema = z.object({
  amount: z
    .union([z.number(), z.string()])
    .transform((val, ctx) => {
      const n = typeof val === "number" ? val : Number(val);
      if (Number.isNaN(n)) {
        ctx.addIssue({ code: "custom", message: "Amount is required" });
        return z.NEVER;
      }
      return n;
    })
    .pipe(
      z
        .number()
        .positive("Amount must be greater than 0")
        .max(1_000_000, "Amount is too large")
    ),
  category: z.enum([
    "food",
    "transport",
    "housing",
    "utilities",
    "entertainment",
    "healthcare",
    "shopping",
    "education",
    "travel",
    "other",
  ]),
  description: z
    .string()
    .min(1, "Description is required")
    .max(120, "Description must be 120 characters or less"),
  date: z
    .string()
    .min(1, "Date is required")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
  paymentMethod: z.enum([
    "cash",
    "credit_card",
    "debit_card",
    "bank_transfer",
    "digital_wallet",
    "other",
  ]),
  notes: z.string().max(500, "Notes must be 500 characters or less").optional(),
  isRecurring: z.boolean().optional(),
  recurrenceFrequency: z.enum(["weekly", "monthly", "yearly"]).optional(),
});

export type ExpenseSchema = z.infer<typeof expenseSchema>;
export type ExpenseFormInput = z.input<typeof expenseSchema>;

export const budgetSchema = z.object({
  overall: z
    .union([z.number(), z.string()])
    .transform((val) => (typeof val === "number" ? val : Number(val) || 0))
    .pipe(z.number().min(0).max(10_000_000)),
});

export type BudgetSchema = z.infer<typeof budgetSchema>;
