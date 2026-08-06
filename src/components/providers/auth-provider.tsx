"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { useExpenseStore } from "@/store/useExpenseStore";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const initAuthListener = useAuthStore((s) => s.initAuthListener);
  const user = useAuthStore((s) => s.user);
  const processRecurring = useExpenseStore((s) => s.processRecurring);
  const hydrated = useExpenseStore((s) => s.hydrated);

  useEffect(() => {
    const unsub = initAuthListener();
    return unsub;
  }, [initAuthListener]);

  // Materialize recurring instances after store rehydrates
  useEffect(() => {
    if (!hydrated) return;
    processRecurring();
  }, [hydrated, processRecurring]);

  // Keep cloudEnabled accurate after mount
  useEffect(() => {
    void user;
  }, [user]);

  return <>{children}</>;
}
