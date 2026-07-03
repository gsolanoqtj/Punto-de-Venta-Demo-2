"use client";

import { formatMoney } from "@/lib/utils/money";
import type { Product } from "@/types/domain";

interface ProductGridProps {
  products: Product[];
  onSelect: (product: Product) => void;
}

export function ProductGrid({ products, onSelect }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <p className="text-sm text-slate-500">No hay productos que coincidan con los filtros.</p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <button
          key={product.id}
          type="button"
          onClick={() => onSelect(product)}
          disabled={product.stock <= 0}
          className="flex flex-col items-start gap-1 rounded-lg border border-slate-200 bg-white p-3 text-left transition-colors hover:border-indigo-400 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="text-xs text-slate-400">{product.sku}</span>
          <span className="text-sm font-medium text-slate-800">{product.name}</span>
          <span className="text-sm font-semibold text-indigo-600">
            {formatMoney(product.price)}
          </span>
          <span className="text-xs text-slate-400">
            {product.stock > 0 ? `Stock: ${product.stock}` : "Sin stock"}
          </span>
        </button>
      ))}
    </div>
  );
}
