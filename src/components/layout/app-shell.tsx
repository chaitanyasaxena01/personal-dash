"use client";

import { useCallback, useEffect, useState } from "react";
import { Header } from "./header";
import { ExpenseFormModal } from "@/components/expenses/expense-form-modal";
import { ShortcutsModal } from "@/components/layout/shortcuts-modal";
import type { Expense } from "@/types/expense";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const openAdd = useCallback(() => {
    setEditing(null);
    setFormOpen(true);
  }, []);

  const openEdit = useCallback((expense: Expense) => {
    setEditing(expense);
    setFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    setFormOpen(false);
    setEditing(null);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isTyping =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable;

      if (e.key === "n" && !isTyping && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        openAdd();
      }
      if (e.key === "?" && !isTyping) {
        e.preventDefault();
        setShortcutsOpen(true);
      }
      if (e.key === "/" && !isTyping) {
        e.preventDefault();
        const search = document.querySelector<HTMLInputElement>(
          '[data-shortcut="search"]'
        );
        search?.focus();
      }
    };

    const onEdit = (e: Event) => {
      const detail = (e as CustomEvent<Expense>).detail;
      if (detail) openEdit(detail);
    };
    const onAdd = () => openAdd();

    window.addEventListener("keydown", handler);
    window.addEventListener("expense:edit", onEdit);
    window.addEventListener("expense:add", onAdd);
    return () => {
      window.removeEventListener("keydown", handler);
      window.removeEventListener("expense:edit", onEdit);
      window.removeEventListener("expense:add", onAdd);
    };
  }, [openAdd, openEdit]);

  return (
    <div className="flex min-h-full flex-col">
      <Header
        onAddExpense={openAdd}
        onShowShortcuts={() => setShortcutsOpen(true)}
      />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>
      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        PersonalDash · Built with Next.js, TypeScript & Recharts · Press{" "}
        <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">
          ?
        </kbd>{" "}
        for shortcuts
      </footer>
      <ExpenseFormModal
        open={formOpen}
        onClose={closeForm}
        expense={editing}
      />
      <ShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
    </div>
  );
}

export function triggerEditExpense(expense: Expense) {
  window.dispatchEvent(new CustomEvent("expense:edit", { detail: expense }));
}

export function triggerAddExpense() {
  window.dispatchEvent(new CustomEvent("expense:add"));
}
