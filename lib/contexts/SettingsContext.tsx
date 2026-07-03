"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { settingsRepository } from "@/lib/repositories";
import type { AppSettings } from "@/types/domain";

interface SettingsContextValue {
  settings: AppSettings;
  loading: boolean;
  updateSettings: (data: Partial<AppSettings>) => Promise<AppSettings>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    settingsRepository.get().then((value) => {
      setSettings(value);
      setLoading(false);
    });
  }, []);

  const updateSettings = useCallback(async (data: Partial<AppSettings>) => {
    const updated = await settingsRepository.update(data);
    setSettings(updated);
    return updated;
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings debe usarse dentro de SettingsProvider");
  return ctx;
}
