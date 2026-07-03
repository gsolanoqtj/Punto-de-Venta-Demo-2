"use client";

import { useState } from "react";
import { useCart } from "@/lib/contexts/CartContext";
import { getLineTotal, getLineUnitPrice, type CartLine as CartLineType } from "@/lib/domain/cart";
import { formatMoney } from "@/lib/utils/money";
import { PriceOverrideEditor } from "./PriceOverrideEditor";

interface CartLineProps {
  line: CartLineType;
}

export function CartLine({ line }: CartLineProps) {
  const { dispatch } = useCart();
  const [editingPrice, setEditingPrice] = useState(false);
  const hasOverride = line.overridePrice != null && line.overridePrice !== line.unitPrice;

  return (
    <div className="flex items-center gap-3 border-b border-slate-100 py-2 last:border-0">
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
            className="text-indigo-500 underline"
            onClick={() => setEditingPrice(true)}
          >
            editar precio
          </button>
          {hasOverride && (
            <button
              type="button"
              className="text-slate-400 underline"
              onClick={() =>
                dispatch({ type: "CLEAR_OVERRIDE_PRICE", productId: line.productId })
              }
            >
              restaurar
            </button>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          className="h-7 w-7 rounded border border-slate-300 text-sm text-slate-600 hover:bg-slate-100"
          onClick={() => dispatch({ type: "DECREMENT", productId: line.productId })}
          aria-label="Disminuir cantidad"
        >
          −
        </button>
        <span className="w-6 text-center text-sm">{line.quantity}</span>
        <button
          type="button"
          className="h-7 w-7 rounded border border-slate-300 text-sm text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          disabled={line.quantity >= line.maxStock}
          onClick={() => dispatch({ type: "INCREMENT", productId: line.productId })}
          aria-label="Aumentar cantidad"
        >
          +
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
        ✕
      </button>

      {editingPrice && <PriceOverrideEditor line={line} onClose={() => setEditingPrice(false)} />}
    </div>
  );
}
