"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { useExpenseStore } from "@/store/useExpenseStore";

export function StoreHydration({ children }: { children: React.ReactNode }) {
  const setHydrated = useExpenseStore((s) => s.setHydrated);

  useEffect(() => {
    const expenseRehydrate = Promise.resolve(
      useExpenseStore.persist.rehydrate()
    );
    const authRehydrate = Promise.resolve(useAuthStore.persist.rehydrate());
    Promise.allSettled([expenseRehydrate, authRehydrate]).finally(() => {
      setHydrated(true);
    });
  }, [setHydrated]);

  return <>{children}</>;
}
