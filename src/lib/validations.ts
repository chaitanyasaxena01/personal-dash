import { z } from "zod";

function isValidCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(Date.UTC(year, month - 1, day));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day
  );
}

function isValidReceiptUrl(value: string): boolean {
  if (value === "") return true;
  if (/^data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/.test(value)) {
    return true;
  }
  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

const currencyEnum = z.enum([
  "USD",
  "EUR",
  "GBP",
  "INR",
  "JPY",
  "CAD",
  "AUD",
]);

const categoryEnum = z.enum([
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
]);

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
  currency: currencyEnum,
  category: categoryEnum,
  description: z
    .string()
    .min(1, "Description is required")
    .max(120, "Description must be 120 characters or less"),
  date: z
    .string()
    .min(1, "Date is required")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format")
    .refine(isValidCalendarDate, "Enter a valid calendar date"),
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
  receiptDataUrl: z
    .string()
    .refine(isValidReceiptUrl, "Receipt must be a valid image data URL or HTTPS URL")
    .optional(),
});

export type ExpenseSchema = z.infer<typeof expenseSchema>;
export type ExpenseFormInput = z.input<typeof expenseSchema>;

export const goalSchema = z.object({
  name: z.string().min(1, "Name is required").max(80),
  targetAmount: z
    .union([z.number(), z.string()])
    .transform((val, ctx) => {
      const n = typeof val === "number" ? val : Number(val);
      if (Number.isNaN(n)) {
        ctx.addIssue({ code: "custom", message: "Target is required" });
        return z.NEVER;
      }
      return n;
    })
    .pipe(z.number().positive("Target must be greater than 0")),
  currentAmount: z
    .union([z.number(), z.string()])
    .transform((val) => {
      const n = typeof val === "number" ? val : Number(val);
      return Number.isNaN(n) ? 0 : n;
    })
    .pipe(z.number().min(0)),
  currency: currencyEnum,
  deadline: z
    .string()
    .refine(
      (val) => val === "" || isValidCalendarDate(val),
      "Enter a valid deadline date"
    )
    .optional(),
  notes: z.string().max(300).optional(),
  color: z.string().optional(),
});

export type GoalSchema = z.infer<typeof goalSchema>;
export type GoalFormInput = z.input<typeof goalSchema>;

export const authSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type AuthSchema = z.infer<typeof authSchema>;
