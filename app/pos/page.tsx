"use client";

import { useMemo, useState } from "react";
import { Cart } from "@/components/pos/Cart";
import { ProductGrid } from "@/components/pos/ProductGrid";
import { ProductSearchFilters } from "@/components/pos/ProductSearchFilters";
import { CartProvider, useCart } from "@/lib/contexts/CartContext";
import { useProducts } from "@/lib/contexts/ProductsContext";
import { EMPTY_PRODUCT_FILTERS, filterProducts } from "@/lib/domain/productFilters";
import type { Product } from "@/types/domain";

function PosContent() {
  const { items: products, loading } = useProducts();
  const { dispatch } = useCart();
  const [filters, setFilters] = useState(EMPTY_PRODUCT_FILTERS);

  const filtered = useMemo(() => filterProducts(products, filters), [products, filters]);

  function handleSelect(product: Product) {
    dispatch({ type: "ADD_ITEM", product });
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-4 p-6 lg:grid-cols-[1fr_320px]">
      <div>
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
      <div>
        <Cart />
      </div>
    </div>
  );
}

export default function PosPage() {
  return (
    <CartProvider>
      <PosContent />
    </CartProvider>
  );
}
