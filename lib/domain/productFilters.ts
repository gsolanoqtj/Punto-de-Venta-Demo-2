import type { Product } from "@/types/domain";

export interface ProductFilters {
  text: string;
  categoryId: string | null;
  brandId: string | null;
  minPrice: number | null;
  maxPrice: number | null;
}

export const EMPTY_PRODUCT_FILTERS: ProductFilters = {
  text: "",
  categoryId: null,
  brandId: null,
  minPrice: null,
  maxPrice: null,
};

/**
 * Combines every filter with AND (not OR) — a product must satisfy all of
 * the active criteria at once, and the category chip is just another
 * criterion in the same combination, not a separate mode.
 */
export function filterProducts(products: Product[], filters: ProductFilters): Product[] {
  const text = filters.text.trim().toLowerCase();
  return products.filter((product) => {
    if (!product.active) return false;
    if (text) {
      const matchesText =
        product.name.toLowerCase().includes(text) || product.sku.toLowerCase().includes(text);
      if (!matchesText) return false;
    }
    if (filters.categoryId && product.categoryId !== filters.categoryId) return false;
    if (filters.brandId && product.brandId !== filters.brandId) return false;
    if (filters.minPrice != null && product.price < filters.minPrice) return false;
    if (filters.maxPrice != null && product.price > filters.maxPrice) return false;
    return true;
  });
}
