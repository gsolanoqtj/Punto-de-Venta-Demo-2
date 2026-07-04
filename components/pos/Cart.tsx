"use client";

import { ShoppingCart } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/contexts/CartContext";
import { getCartSubtotal } from "@/lib/domain/cart";
import { formatMoney } from "@/lib/utils/money";
import { CartLine } from "./CartLine";

export function Cart() {
  const { lines } = useCart();
  const subtotal = getCartSubtotal(lines);
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  const [pulse, setPulse] = useState(false);
  const prevCountRef = useRef(itemCount);

  useEffect(() => {
    if (itemCount > prevCountRef.current) {
      setPulse(true);
      const timeout = setTimeout(() => setPulse(false), 300);
      prevCountRef.current = itemCount;
      return () => clearTimeout(timeout);
    }
    prevCountRef.current = itemCount;
  }, [itemCount]);

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
        <ShoppingCart className="h-4 w-4 text-slate-500" />
        <h2 className="text-sm font-semibold text-slate-800">Carrito</h2>
        {itemCount > 0 && (
          <span
            className={`ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-xs font-bold text-white transition-transform duration-200 ${
              pulse ? "scale-125" : "scale-100"
            }`}
          >
            {itemCount}
          </span>
        )}
      </div>

      {lines.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-4 py-8 text-slate-400">
          <ShoppingCart className="h-8 w-8" strokeWidth={1.5} />
          <p className="text-sm">Agrega productos para iniciar una venta.</p>
        </div>
      ) : (
        <div className="flex flex-col px-4">
          {lines.map((line) => (
            <CartLine key={line.productId} line={line} />
          ))}
        </div>
      )}

      <div className="sticky bottom-0 flex items-center justify-between border-t border-slate-200 bg-white px-4 py-3">
        <span className="text-sm font-medium text-slate-600">Total</span>
        <span className="text-xl font-bold text-slate-900">{formatMoney(subtotal)}</span>
      </div>
    </div>
  );
}
