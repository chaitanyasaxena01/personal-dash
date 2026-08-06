"use client";

import { useEffect } from "react";
import { useExpenseStore } from "@/store/useExpenseStore";

export function StoreHydration({ children }: { children: React.ReactNode }) {
  const setHydrated = useExpenseStore((s) => s.setHydrated);

  useEffect(() => {
    const result = useExpenseStore.persist.rehydrate();
    Promise.resolve(result).finally(() => {
      setHydrated(true);
    });
  }, [setHydrated]);

  return <>{children}</>;
}
