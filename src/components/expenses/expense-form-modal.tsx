"use client";

import { Modal } from "@/components/ui/modal";
import { ExpenseForm } from "./expense-form";
import type { Expense } from "@/types/expense";

interface ExpenseFormModalProps {
  open: boolean;
  onClose: () => void;
  expense?: Expense | null;
}

export function ExpenseFormModal({
  open,
  onClose,
  expense,
}: ExpenseFormModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={expense ? "Edit expense" : "Add expense"}
      description={
        expense
          ? "Update the details of this expense"
          : "Record a new expense — press N anytime to open this form"
      }
      size="lg"
    >
      <ExpenseForm
        key={expense?.id ?? "new"}
        expense={expense}
        onSuccess={onClose}
        onCancel={onClose}
      />
    </Modal>
  );
}
