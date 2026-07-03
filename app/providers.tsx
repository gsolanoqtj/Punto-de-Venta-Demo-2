"use client";

import { useState } from "react";
import { BrandsProvider } from "@/lib/contexts/BrandsContext";
import { CategoriesProvider } from "@/lib/contexts/CategoriesContext";
import { ClientsProvider } from "@/lib/contexts/ClientsContext";
import { ProductsProvider } from "@/lib/contexts/ProductsContext";
import { SalesProvider } from "@/lib/contexts/SalesContext";
import { SettingsProvider } from "@/lib/contexts/SettingsContext";
import { ToastProvider } from "@/lib/contexts/ToastContext";
import { initStorage } from "@/lib/storage";
import { ToastStack } from "@/components/ui/Toast";

export function Providers({ children }: { children: React.ReactNode }) {
  // Lazy initializer runs synchronously during the first render, before any
  // child effect fires — guaranteeing seed/migrations complete before any
  // repository read, without an effect+setState render cascade.
  useState(() => {
    initStorage();
    return null;
  });

  return (
    <ToastProvider>
      <SettingsProvider>
        <BrandsProvider>
          <CategoriesProvider>
            <ProductsProvider>
              <ClientsProvider>
                <SalesProvider>
                  {children}
                  <ToastStack />
                </SalesProvider>
              </ClientsProvider>
            </ProductsProvider>
          </CategoriesProvider>
        </BrandsProvider>
      </SettingsProvider>
    </ToastProvider>
  );
}
