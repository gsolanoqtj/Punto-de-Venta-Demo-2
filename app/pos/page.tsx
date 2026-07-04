"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Cart } from "@/components/pos/Cart";
import { ProductGrid } from "@/components/pos/ProductGrid";
import { ProductSearchFilters } from "@/components/pos/ProductSearchFilters";
import { SaleSummary } from "@/components/pos/SaleSummary";
import { CartProvider, useCart } from "@/lib/contexts/CartContext";
import { useProducts } from "@/lib/contexts/ProductsContext";
import { useToast } from "@/lib/contexts/ToastContext";
import { EMPTY_PRODUCT_FILTERS, filterProducts } from "@/lib/domain/productFilters";
import type { Product, Sale } from "@/types/domain";

function PosContent() {
  const { items: products, loading, refresh } = useProducts();
  const { lines, dispatch } = useCart();
  const { showToast } = useToast();
  const router = useRouter();
  const [filters, setFilters] = useState(EMPTY_PRODUCT_FILTERS);

  const filtered = useMemo(() => filterProducts(products, filters), [products, filters]);
  const cartQuantities = useMemo(
    () => Object.fromEntries(lines.map((line) => [line.productId, line.quantity])),
    [lines],
  );

  function handleSelect(product: Product) {
    dispatch({ type: "ADD_ITEM", product });
  }

  async function handleSaleCompleted(sale: Sale) {
    await refresh();
    showToast(`Venta ${sale.correlativo} registrada`);
    router.push(`/ventas/detalle?id=${sale.id}`);
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-4 p-6 lg:grid-cols-[1fr_340px]">
      <div>
        <h1 className="mb-4 text-xl font-semibold text-slate-800">Punto de Venta</h1>
        <div className="mb-4">
          <ProductSearchFilters filters={filters} onChange={setFilters} />
        </div>
        {loading ? (
          <p className="text-sm text-slate-500">Cargando...</p>
        ) : (
          <ProductGrid products={filtered} cartQuantities={cartQuantities} onSelect={handleSelect} />
        )}
      </div>
      <div className="flex flex-col gap-4 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
        <Cart />
        <SaleSummary onCompleted={handleSaleCompleted} />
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
