"use client";

import { Search, X, Filter } from "lucide-react";
import { useExpenseStore } from "@/store/useExpenseStore";
import { CATEGORIES, CURRENCIES, PAYMENT_METHODS } from "@/lib/constants";
import type {
  CurrencyCode,
  ExpenseCategory,
  PaymentMethod,
} from "@/types/expense";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function ExpenseFilters() {
  const filters = useExpenseStore((s) => s.filters);
  const setFilters = useExpenseStore((s) => s.setFilters);
  const resetFilters = useExpenseStore((s) => s.resetFilters);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const hasActiveFilters =
    filters.search ||
    filters.categories.length > 0 ||
    filters.paymentMethods.length > 0 ||
    (filters.currencies?.length ?? 0) > 0 ||
    filters.dateFrom ||
    filters.dateTo ||
    filters.minAmount !== null ||
    filters.maxAmount !== null;

  const toggleCategory = (cat: ExpenseCategory) => {
    const next = filters.categories.includes(cat)
      ? filters.categories.filter((c) => c !== cat)
      : [...filters.categories, cat];
    setFilters({ categories: next });
  };

  const togglePayment = (method: PaymentMethod) => {
    const next = filters.paymentMethods.includes(method)
      ? filters.paymentMethods.filter((m) => m !== method)
      : [...filters.paymentMethods, method];
    setFilters({ paymentMethods: next });
  };

  const toggleCurrency = (code: CurrencyCode) => {
    const current = filters.currencies ?? [];
    const next = current.includes(code)
      ? current.filter((c) => c !== code)
      : [...current, code];
    setFilters({ currencies: next });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            data-shortcut="search"
            placeholder="Search expenses… (press /)"
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
            className="pl-9"
            aria-label="Search expenses"
          />
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant={showAdvanced ? "secondary" : "outline"}
            size="sm"
            onClick={() => setShowAdvanced((v) => !v)}
            aria-expanded={showAdvanced}
          >
            <Filter className="h-4 w-4" />
            Filters
            {hasActiveFilters && (
              <Badge variant="default" className="ml-1 h-5 min-w-5 justify-center px-1">
                !
              </Badge>
            )}
          </Button>
          {hasActiveFilters && (
            <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
              <X className="h-4 w-4" />
              Clear
            </Button>
          )}
        </div>
      </div>

      {showAdvanced && (
        <div className="rounded-xl border border-border bg-card p-4 space-y-4 animate-in fade-in">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="dateFrom">From date</Label>
              <Input
                id="dateFrom"
                type="date"
                value={filters.dateFrom ?? ""}
                onChange={(e) =>
                  setFilters({ dateFrom: e.target.value || null })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dateTo">To date</Label>
              <Input
                id="dateTo"
                type="date"
                value={filters.dateTo ?? ""}
                onChange={(e) => setFilters({ dateTo: e.target.value || null })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minAmount">Min amount</Label>
              <Input
                id="minAmount"
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={filters.minAmount ?? ""}
                onChange={(e) =>
                  setFilters({
                    minAmount: e.target.value ? Number(e.target.value) : null,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxAmount">Max amount</Label>
              <Input
                id="maxAmount"
                type="number"
                min="0"
                step="0.01"
                placeholder="Any"
                value={filters.maxAmount ?? ""}
                onChange={(e) =>
                  setFilters({
                    maxAmount: e.target.value ? Number(e.target.value) : null,
                  })
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Categories</Label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => {
                const active = filters.categories.includes(c.value);
                return (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => toggleCategory(c.value)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      active
                        ? "border-transparent text-white"
                        : "border-border bg-background text-muted-foreground hover:bg-accent"
                    )}
                    style={
                      active
                        ? { backgroundColor: c.color, borderColor: c.color }
                        : undefined
                    }
                    aria-pressed={active}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Payment methods</Label>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_METHODS.map((p) => {
                const active = filters.paymentMethods.includes(p.value);
                return (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => togglePayment(p.value)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      active
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground hover:bg-accent"
                    )}
                    aria-pressed={active}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Currencies</Label>
            <div className="flex flex-wrap gap-2">
              {CURRENCIES.map((c) => {
                const active = (filters.currencies ?? []).includes(c.code);
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => toggleCurrency(c.code)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      active
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground hover:bg-accent"
                    )}
                    aria-pressed={active}
                  >
                    {c.code}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
