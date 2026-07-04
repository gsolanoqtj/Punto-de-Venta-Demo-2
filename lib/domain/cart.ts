import type { Product } from "@/types/domain";

export interface CartLine {
  productId: string;
  productName: string;
  sku: string;
  /** Optional — only used for the category color dot in the cart UI. */
  categoryId?: string;
  unitPrice: number;
  overridePrice?: number;
  quantity: number;
  maxStock: number;
}

export type CartAction =
  | { type: "ADD_ITEM"; product: Product }
  | { type: "INCREMENT"; productId: string }
  | { type: "DECREMENT"; productId: string }
  | { type: "SET_QUANTITY"; productId: string; quantity: number }
  | { type: "REMOVE_ITEM"; productId: string }
  | { type: "SET_OVERRIDE_PRICE"; productId: string; price: number }
  | { type: "CLEAR_OVERRIDE_PRICE"; productId: string }
  | { type: "RESET" };

export function cartReducer(state: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case "ADD_ITEM": {
      const existing = state.find((line) => line.productId === action.product.id);
      if (existing) {
        if (existing.quantity >= existing.maxStock) return state;
        return state.map((line) =>
          line.productId === action.product.id ? { ...line, quantity: line.quantity + 1 } : line,
        );
      }
      if (action.product.stock <= 0) return state;
      const newLine: CartLine = {
        productId: action.product.id,
        productName: action.product.name,
        sku: action.product.sku,
        categoryId: action.product.categoryId,
        unitPrice: action.product.price,
        quantity: 1,
        maxStock: action.product.stock,
      };
      return [...state, newLine];
    }
    case "INCREMENT":
      return state.map((line) =>
        line.productId === action.productId && line.quantity < line.maxStock
          ? { ...line, quantity: line.quantity + 1 }
          : line,
      );
    case "DECREMENT":
      return state
        .map((line) =>
          line.productId === action.productId ? { ...line, quantity: line.quantity - 1 } : line,
        )
        .filter((line) => line.quantity > 0);
    case "SET_QUANTITY":
      return state
        .map((line) =>
          line.productId === action.productId
            ? { ...line, quantity: Math.min(Math.max(action.quantity, 0), line.maxStock) }
            : line,
        )
        .filter((line) => line.quantity > 0);
    case "REMOVE_ITEM":
      return state.filter((line) => line.productId !== action.productId);
    case "SET_OVERRIDE_PRICE":
      return state.map((line) =>
        line.productId === action.productId ? { ...line, overridePrice: action.price } : line,
      );
    case "CLEAR_OVERRIDE_PRICE":
      return state.map((line) =>
        line.productId === action.productId ? { ...line, overridePrice: undefined } : line,
      );
    case "RESET":
      return [];
    default:
      return state;
  }
}

export function getLineUnitPrice(line: CartLine): number {
  return line.overridePrice ?? line.unitPrice;
}

export function getLineTotal(line: CartLine): number {
  return Math.round(getLineUnitPrice(line) * line.quantity * 100) / 100;
}

export function getCartSubtotal(lines: CartLine[]): number {
  return Math.round(lines.reduce((sum, line) => sum + getLineTotal(line), 0) * 100) / 100;
}
