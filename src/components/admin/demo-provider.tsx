"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createAdminSeed } from "@/data/admin/seed";
import { ADMIN_DEMO_STORAGE_KEY, LEGACY_ADMIN_DEMO_STORAGE_KEY, readAdminDemoState, resetAdminDemoState, writeAdminDemoState } from "@/lib/admin/demo-store";
import type { AdminDemoData } from "@/types/admin";

type DemoContextValue = { data: AdminDemoData; update: (updater: (current: AdminDemoData) => AdminDemoData) => void; reset: () => void; toast: string; notify: (message: string) => void; clearToast: () => void };
const DemoContext = createContext<DemoContextValue | null>(null);
const browserStorage = () => { try { return typeof window === "undefined" ? undefined : window.localStorage; } catch { return undefined; } };

export function AdminDemoProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(createAdminSeed);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState("");
  const update = useCallback((updater: (current: AdminDemoData) => AdminDemoData) => setData(updater), []);
  const reset = useCallback(() => { setData(resetAdminDemoState(browserStorage())); setToast("Datos de demostración reiniciados."); }, []);
  const notify = useCallback((message: string) => setToast(message), []);
  const clearToast = useCallback(() => setToast(""), []);
  useEffect(() => {
    const hydrate = () => { setData(readAdminDemoState(browserStorage())); setHydrated(true); };
    hydrate();
    const onStorage = (event: StorageEvent) => { if (event.key === ADMIN_DEMO_STORAGE_KEY || event.key === LEGACY_ADMIN_DEMO_STORAGE_KEY || event.key === null) setData(readAdminDemoState(browserStorage())); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => { if (hydrated) writeAdminDemoState(data, browserStorage()); }, [data, hydrated]);
  const value = useMemo(() => ({ data, update, reset, toast, notify, clearToast }), [data, update, reset, toast, notify, clearToast]);
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useAdminDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useAdminDemo debe utilizarse dentro de AdminDemoProvider.");
  return context;
}
