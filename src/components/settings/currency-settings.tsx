"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { useExpenseStore } from "@/store/useExpenseStore";
import { CURRENCIES } from "@/lib/constants";
import { fetchLiveRates, formatCurrency } from "@/lib/currency";
import type { CurrencyCode } from "@/types/expense";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function CurrencySettings() {
  const settings = useExpenseStore((s) => s.settings);
  const setBaseCurrency = useExpenseStore((s) => s.setBaseCurrency);
  const setExchangeRates = useExpenseStore((s) => s.setExchangeRates);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const refreshRates = async () => {
    setLoading(true);
    setMsg(null);
    const { rates, isFallback } = await fetchLiveRates();
    setExchangeRates(rates);
    setLoading(false);
    setMsg(
      isFallback
        ? "Could not reach Frankfurter API — using fallback rates"
        : "Rates updated from Frankfurter API"
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Currency</CardTitle>
        <CardDescription>
          Base currency for totals · expenses keep their original currency
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="max-w-xs space-y-2">
          <Label htmlFor="base-currency">Base currency</Label>
          <Select
            id="base-currency"
            value={settings.baseCurrency}
            onChange={(e) =>
              setBaseCurrency(e.target.value as CurrencyCode)
            }
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={refreshRates}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh live rates
          </Button>
          {msg && <span className="text-xs text-muted-foreground">{msg}</span>}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-muted-foreground">
          {CURRENCIES.map((c) => (
            <div key={c.code} className="rounded-md border border-border px-2 py-1.5">
              <span className="font-medium text-foreground">{c.code}</span>
              <br />
              1 USD = {settings.exchangeRates[c.code]}
              <br />
              <span className="tabular-nums">
                {formatCurrency(100, c.code)} sample
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
