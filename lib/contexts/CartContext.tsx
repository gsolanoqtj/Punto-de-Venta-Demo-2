"use client";

import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from "react";
import { cartReducer, type CartAction, type CartLine } from "@/lib/domain/cart";

interface CartContextValue {
  lines: CartLine[];
  dispatch: Dispatch<CartAction>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(cartReducer, []);
  return <CartContext.Provider value={{ lines, dispatch }}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}
