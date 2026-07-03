import { describe, expect, it } from "vitest";
import type { Product } from "@/types/domain";
import { filterProducts } from "./productFilters";

function makeProduct(overrides: Partial<Product>): Product {
  return {
    id: overrides.id ?? "p",
    sku: "SKU",
    name: "Producto",
    brandId: "b1",
    categoryId: "c1",
    price: 10,
    stock: 5,
    active: true,
    createdAt: "",
    updatedAt: "",
    ...overrides,
  };
}

const products: Product[] = [
  makeProduct({
    id: "1",
    name: "Arroz 1kg",
    sku: "ABR-001",
    brandId: "b1",
    categoryId: "cat-abarrotes",
    price: 4.5,
  }),
  makeProduct({
    id: "2",
    name: "Gaseosa 500ml",
    sku: "BEB-001",
    brandId: "b1",
    categoryId: "cat-bebidas",
    price: 3,
  }),
  makeProduct({
    id: "3",
    name: "Televisor 32",
    sku: "ELE-001",
    brandId: "b2",
    categoryId: "cat-electro",
    price: 899,
  }),
  makeProduct({
    id: "4",
    name: "Producto inactivo",
    sku: "INA-001",
    brandId: "b1",
    categoryId: "cat-abarrotes",
    price: 1,
    active: false,
  }),
];

const NO_FILTERS = { text: "", categoryId: null, brandId: null, minPrice: null, maxPrice: null };

describe("filterProducts", () => {
  it("excludes inactive products regardless of filters", () => {
    const result = filterProducts(products, NO_FILTERS);
    expect(result.find((p) => p.id === "4")).toBeUndefined();
  });

  it("matches text against name or sku", () => {
    const result = filterProducts(products, { ...NO_FILTERS, text: "beb-001" });
    expect(result.map((p) => p.id)).toEqual(["2"]);
  });

  it("combines category and brand filters with AND, not OR", () => {
    const result = filterProducts(products, {
      ...NO_FILTERS,
      categoryId: "cat-bebidas",
      brandId: "b2", // Televisor's brand, but Televisor isn't in cat-bebidas
    });
    expect(result).toHaveLength(0);
  });

  it("combines text with a category chip", () => {
    const result = filterProducts(products, {
      ...NO_FILTERS,
      text: "televisor",
      categoryId: "cat-electro",
    });
    expect(result.map((p) => p.id)).toEqual(["3"]);
  });

  it("applies a price range", () => {
    const result = filterProducts(products, { ...NO_FILTERS, minPrice: 500 });
    expect(result.map((p) => p.id)).toEqual(["3"]);
  });
});
