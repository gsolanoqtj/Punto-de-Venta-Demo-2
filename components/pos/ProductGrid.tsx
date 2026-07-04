"use client";

import { PackageSearch } from "lucide-react";
import { LOW_STOCK_THRESHOLD } from "@/lib/domain/constants";
import { getCategoryColor } from "@/lib/utils/categoryColor";
import { getInitial } from "@/lib/utils/initials";
import { formatMoney } from "@/lib/utils/money";
import type { Product } from "@/types/domain";

interface ProductGridProps {
  products: Product[];
  cartQuantities: Record<string, number>;
  onSelect: (product: Product) => void;
}

export function ProductGrid({ products, cartQuantities, onSelect }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-slate-300 py-10 text-slate-400">
        <PackageSearch className="h-8 w-8" strokeWidth={1.5} />
        <p className="text-sm">No hay productos que coincidan con los filtros.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => {
        const color = getCategoryColor(product.categoryId);
        const outOfStock = product.stock <= 0;
        const lowStock = !outOfStock && product.stock <= LOW_STOCK_THRESHOLD;
        const inCartQty = cartQuantities[product.id] ?? 0;

        return (
          <button
            key={product.id}
            type="button"
            onClick={() => onSelect(product)}
            disabled={outOfStock}
            className={`group relative flex min-h-[132px] flex-col items-start gap-2 rounded-xl border-2 bg-white p-3 text-left shadow-sm transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${
              outOfStock ? "border-slate-200" : `${color.border} hover:shadow-md`
            }`}
          >
            {inCartQty > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-white bg-indigo-600 px-1.5 text-xs font-bold text-white shadow">
                ×{inCartQty}
              </span>
            )}
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${color.bg} ${color.text}`}
            >
              {getInitial(product.name)}
            </div>
            <span className="line-clamp-2 text-sm font-medium text-slate-800">{product.name}</span>
            <span className="mt-auto text-base font-bold text-slate-900">
              {formatMoney(product.price)}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                outOfStock
                  ? "bg-red-100 text-red-600"
                  : lowStock
                    ? "bg-amber-100 text-amber-700"
                    : "bg-slate-100 text-slate-500"
              }`}
            >
              {outOfStock ? "Sin stock" : `Stock: ${product.stock}`}
            </span>
          </button>
        );
      })}
    </div>
  );
}
