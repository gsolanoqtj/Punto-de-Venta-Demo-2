import { describe, expect, it } from "vitest";
import type { Product } from "@/types/domain";
import { cartReducer, getCartSubtotal, getLineTotal, getLineUnitPrice, type CartLine } from "./cart";

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: "p1",
    sku: "SKU1",
    name: "Producto 1",
    brandId: "b1",
    categoryId: "c1",
    price: 10,
    stock: 5,
    active: true,
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("cartReducer", () => {
  it("adds a new product as a line with quantity 1", () => {
    const state = cartReducer([], { type: "ADD_ITEM", product: makeProduct() });
    expect(state).toHaveLength(1);
    expect(state[0].quantity).toBe(1);
  });

  it("increments quantity instead of duplicating when adding the same product again", () => {
    let state = cartReducer([], { type: "ADD_ITEM", product: makeProduct() });
    state = cartReducer(state, { type: "ADD_ITEM", product: makeProduct() });
    expect(state).toHaveLength(1);
    expect(state[0].quantity).toBe(2);
  });

  it("does not add a product with zero stock", () => {
    const state = cartReducer([], { type: "ADD_ITEM", product: makeProduct({ stock: 0 }) });
    expect(state).toHaveLength(0);
  });

  it("clamps increments at the product's stock", () => {
    let state = cartReducer([], { type: "ADD_ITEM", product: makeProduct({ stock: 2 }) });
    state = cartReducer(state, { type: "INCREMENT", productId: "p1" });
    state = cartReducer(state, { type: "INCREMENT", productId: "p1" });
    expect(state[0].quantity).toBe(2);
  });

  it("removes the line once quantity is decremented to 0", () => {
    let state = cartReducer([], { type: "ADD_ITEM", product: makeProduct() });
    state = cartReducer(state, { type: "DECREMENT", productId: "p1" });
    expect(state).toHaveLength(0);
  });

  it("clears the override price on CLEAR_OVERRIDE_PRICE", () => {
    let state = cartReducer([], { type: "ADD_ITEM", product: makeProduct() });
    state = cartReducer(state, { type: "SET_OVERRIDE_PRICE", productId: "p1", price: 7 });
    expect(state[0].overridePrice).toBe(7);
    state = cartReducer(state, { type: "CLEAR_OVERRIDE_PRICE", productId: "p1" });
    expect(state[0].overridePrice).toBeUndefined();
  });
});

describe("getLineTotal / getCartSubtotal", () => {
  it("uses the override price when present", () => {
    const line: CartLine = {
      productId: "p1",
      productName: "Producto 1",
      sku: "SKU1",
      unitPrice: 10,
      overridePrice: 7,
      quantity: 3,
      maxStock: 10,
    };
    expect(getLineUnitPrice(line)).toBe(7);
    expect(getLineTotal(line)).toBe(21);
  });

  it("sums line totals across the cart", () => {
    const lines: CartLine[] = [
      { productId: "p1", productName: "A", sku: "A", unitPrice: 4.5, quantity: 3, maxStock: 10 },
      { productId: "p2", productName: "B", sku: "B", unitPrice: 3, quantity: 1, maxStock: 10 },
    ];
    expect(getCartSubtotal(lines)).toBe(16.5);
  });
});
