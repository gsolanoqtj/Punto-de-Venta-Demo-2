"use client";

import { useCart } from "@/lib/contexts/CartContext";
import { getCartSubtotal } from "@/lib/domain/cart";
import { formatMoney } from "@/lib/utils/money";
import { CartLine } from "./CartLine";

export function Cart() {
  const { lines } = useCart();
  const subtotal = getCartSubtotal(lines);

  return (
    <div className="flex flex-col rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-2 text-sm font-semibold text-slate-800">Carrito</h2>
      {lines.length === 0 ? (
        <p className="text-sm text-slate-500">Agrega productos para iniciar una venta.</p>
      ) : (
        <div className="flex flex-col">
          {lines.map((line) => (
            <CartLine key={line.productId} line={line} />
          ))}
        </div>
      )}
      <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
        <span className="text-sm font-medium text-slate-600">Total</span>
        <span className="text-lg font-semibold text-slate-800">{formatMoney(subtotal)}</span>
      </div>
    </div>
  );
}
