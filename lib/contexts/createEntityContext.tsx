"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { CrudRepository } from "@/lib/repositories/types";

interface EntityContextValue<T, TCreate, TUpdate> {
  items: T[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  create: (data: TCreate) => Promise<T>;
  update: (id: string, data: TUpdate) => Promise<T>;
  remove: (id: string) => Promise<void>;
}

/**
 * Builds a Context + Provider + hook trio backed by a CrudRepository.
 * Brands, Categories, Products and Clients all share this identical
 * list/create/update/remove shape, so this factory avoids re-writing the
 * same context boilerplate four times.
 */
export function createEntityContext<T, TCreate, TUpdate>(
  repository: CrudRepository<T, TCreate, TUpdate>,
  errorLabel: string,
) {
  const Context = createContext<EntityContextValue<T, TCreate, TUpdate> | null>(null);

  function Provider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<T[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
      setLoading(true);
      try {
        setItems(await repository.list());
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : `No se pudo cargar ${errorLabel}`);
      } finally {
        setLoading(false);
      }
    }, []);

    useEffect(() => {
      refresh();
    }, [refresh]);

    const create = useCallback(
      async (data: TCreate) => {
        const entity = await repository.create(data);
        await refresh();
        return entity;
      },
      [refresh],
    );

    const update = useCallback(
      async (id: string, data: TUpdate) => {
        const entity = await repository.update(id, data);
        await refresh();
        return entity;
      },
      [refresh],
    );

    const remove = useCallback(
      async (id: string) => {
        await repository.remove(id);
        await refresh();
      },
      [refresh],
    );

    return (
      <Context.Provider value={{ items, loading, error, refresh, create, update, remove }}>
        {children}
      </Context.Provider>
    );
  }

  function useEntity() {
    const ctx = useContext(Context);
    if (!ctx) throw new Error(`El hook de ${errorLabel} debe usarse dentro de su Provider`);
    return ctx;
  }

  return { Provider, useEntity };
}
