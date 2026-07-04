"use client";

import { Minus, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/contexts/CartContext";
import { getLineTotal, getLineUnitPrice, type CartLine as CartLineType } from "@/lib/domain/cart";
import { formatMoney } from "@/lib/utils/money";
import { getCategoryColor } from "@/lib/utils/categoryColor";
import { PriceOverrideEditor } from "./PriceOverrideEditor";

interface CartLineProps {
  line: CartLineType;
}

export function CartLine({ line }: CartLineProps) {
  const { dispatch } = useCart();
  const [editingPrice, setEditingPrice] = useState(false);
  const hasOverride = line.overridePrice != null && line.overridePrice !== line.unitPrice;
  const color = getCategoryColor(line.categoryId);

  return (
    <div className="flex items-center gap-3 border-b border-dashed border-slate-200 py-3 last:border-0">
      <span className={`h-2 w-2 shrink-0 rounded-full ${color.dot}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-slate-800">{line.productName}</p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          {hasOverride ? (
            <>
              <span className="line-through">{formatMoney(line.unitPrice)}</span>
              <span className="font-semibold text-indigo-600">
                {formatMoney(getLineUnitPrice(line))}
              </span>
            </>
          ) : (
            <span>{formatMoney(line.unitPrice)}</span>
          )}
          <button
            type="button"
            className="inline-flex items-center gap-0.5 text-indigo-500 hover:text-indigo-700"
            onClick={() => setEditingPrice(true)}
            aria-label="Editar precio"
          >
            <Pencil className="h-3 w-3" />
          </button>
          {hasOverride && (
            <button
              type="button"
              className="inline-flex items-center gap-0.5 text-slate-400 hover:text-slate-600"
              onClick={() => dispatch({ type: "CLEAR_OVERRIDE_PRICE", productId: line.productId })}
              aria-label="Restaurar precio original"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 rounded-full bg-slate-50 p-1">
        <button
          type="button"
          className="flex h-6 w-6 items-center justify-center rounded-full text-slate-600 hover:bg-white hover:shadow-sm"
          onClick={() => dispatch({ type: "DECREMENT", productId: line.productId })}
          aria-label="Disminuir cantidad"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-5 text-center text-sm font-medium">{line.quantity}</span>
        <button
          type="button"
          className="flex h-6 w-6 items-center justify-center rounded-full text-slate-600 hover:bg-white hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-40"
          disabled={line.quantity >= line.maxStock}
          onClick={() => dispatch({ type: "INCREMENT", productId: line.productId })}
          aria-label="Aumentar cantidad"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="w-20 text-right text-sm font-semibold text-slate-800">
        {formatMoney(getLineTotal(line))}
      </div>
      <button
        type="button"
        className="text-slate-400 hover:text-red-500"
        onClick={() => dispatch({ type: "REMOVE_ITEM", productId: line.productId })}
        aria-label="Quitar del carrito"
      >
        <Trash2 className="h-4 w-4" />
      </button>

      {editingPrice && <PriceOverrideEditor line={line} onClose={() => setEditingPrice(false)} />}
    </div>
  );
}
