"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { salesRepository, type AbonoInput } from "@/lib/repositories";
import type { Sale } from "@/types/domain";

interface SalesContextValue {
  sales: Sale[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addAbono: (saleId: string, input: AbonoInput) => Promise<Sale>;
}

const SalesContext = createContext<SalesContextValue | null>(null);

export function SalesProvider({ children }: { children: ReactNode }) {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setSales(await salesRepository.list());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar las ventas");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Standard fetch-on-mount effect (identical shape to createEntityContext's
    // Provider, which this lint rule doesn't flag when nested in a factory).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  const addAbono = useCallback(
    async (saleId: string, input: AbonoInput) => {
      const updated = await salesRepository.addAbono(saleId, input);
      await refresh();
      return updated;
    },
    [refresh],
  );

  return (
    <SalesContext.Provider value={{ sales, loading, error, refresh, addAbono }}>
      {children}
    </SalesContext.Provider>
  );
}

export function useSales() {
  const ctx = useContext(SalesContext);
  if (!ctx) throw new Error("useSales debe usarse dentro de SalesProvider");
  return ctx;
}
