"use client";

import { useMemo, useState } from "react";
import { ProductGrid } from "@/components/pos/ProductGrid";
import { ProductSearchFilters } from "@/components/pos/ProductSearchFilters";
import { useProducts } from "@/lib/contexts/ProductsContext";
import { useToast } from "@/lib/contexts/ToastContext";
import { EMPTY_PRODUCT_FILTERS, filterProducts } from "@/lib/domain/productFilters";
import type { Product } from "@/types/domain";

export default function PosPage() {
  const { items: products, loading } = useProducts();
  const { showToast } = useToast();
  const [filters, setFilters] = useState(EMPTY_PRODUCT_FILTERS);

  const filtered = useMemo(() => filterProducts(products, filters), [products, filters]);

  function handleSelect(product: Product) {
    showToast(`${product.name} — el carrito se agrega en el siguiente paso`);
  }

  return (
    <div className="mx-auto max-w-6xl p-6">
      <h1 className="mb-4 text-xl font-semibold text-slate-800">Punto de Venta</h1>
      <div className="mb-4">
        <ProductSearchFilters filters={filters} onChange={setFilters} />
      </div>
      {loading ? (
        <p className="text-sm text-slate-500">Cargando...</p>
      ) : (
        <ProductGrid products={filtered} onSelect={handleSelect} />
      )}
    </div>
  );
}
