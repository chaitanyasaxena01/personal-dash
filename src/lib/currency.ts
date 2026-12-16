import { CURRENCY_MAP, DEFAULT_EXCHANGE_RATES } from "./constants";
import type { CurrencyCode } from "@/types/expense";

/**
 * Convert amount from one currency to another using USD-based rates.
 * rate[c] = units of c per 1 USD
 */
export function convertAmount(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  rates: Record<CurrencyCode, number> = DEFAULT_EXCHANGE_RATES
): number {
  if (from === to) return amount;
  const fromRate = rates[from] || 1;
  const toRate = rates[to] || 1;
  const inUsd = amount / fromRate;
  return Math.round(inUsd * toRate * 100) / 100;
}

export function toBaseAmount(
  amount: number,
  currency: CurrencyCode,
  baseCurrency: CurrencyCode,
  rates: Record<CurrencyCode, number>
): number {
  return convertAmount(amount, currency, baseCurrency, rates);
}

export function formatCurrency(
  amount: number,
  currency: CurrencyCode = "USD"
): string {
  const meta = CURRENCY_MAP[currency] ?? CURRENCY_MAP.USD;
  return new Intl.NumberFormat(meta.locale, {
    style: "currency",
    currency: meta.code,
    minimumFractionDigits: currency === "JPY" ? 0 : 2,
    maximumFractionDigits: currency === "JPY" ? 0 : 2,
  }).format(amount);
}

export interface LiveRatesResult {
  rates: Record<CurrencyCode, number>;
  isFallback: boolean;
}

/** Try Frankfurter API for live rates; falls back to defaults on failure */
export async function fetchLiveRates(): Promise<LiveRatesResult> {
  try {
    const res = await fetch(
      "https://api.frankfurter.app/latest?from=USD&to=EUR,GBP,INR,JPY,CAD,AUD"
    );
    if (!res.ok) throw new Error("rate fetch failed");
    const data = (await res.json()) as { rates?: Record<string, number> };
    if (!data?.rates || typeof data.rates !== "object") {
      throw new Error("invalid rate payload");
    }
    return {
      rates: {
        USD: 1,
        EUR: data.rates.EUR ?? DEFAULT_EXCHANGE_RATES.EUR,
        GBP: data.rates.GBP ?? DEFAULT_EXCHANGE_RATES.GBP,
        INR: data.rates.INR ?? DEFAULT_EXCHANGE_RATES.INR,
        JPY: data.rates.JPY ?? DEFAULT_EXCHANGE_RATES.JPY,
        CAD: data.rates.CAD ?? DEFAULT_EXCHANGE_RATES.CAD,
        AUD: data.rates.AUD ?? DEFAULT_EXCHANGE_RATES.AUD,
      },
      isFallback: false,
    };
  } catch {
    return {
      rates: { ...DEFAULT_EXCHANGE_RATES },
      isFallback: true,
    };
  }
}
