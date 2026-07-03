import { STORAGE_KEYS } from "@/lib/storage/storageKeys";
import type { Product } from "@/types/domain";
import { createLocalStorageCrudRepository } from "./localStorageCrud";

export interface ProductCreateInput {
  sku: string;
  name: string;
  brandId: string;
  categoryId: string;
  price: number;
  stock: number;
  active?: boolean;
}

export type ProductUpdateInput = Partial<ProductCreateInput>;

const base = createLocalStorageCrudRepository<Product, ProductCreateInput, ProductUpdateInput>(
  STORAGE_KEYS.products,
  (id, data, now) => ({
    id,
    sku: data.sku,
    name: data.name,
    brandId: data.brandId,
    categoryId: data.categoryId,
    price: data.price,
    stock: data.stock,
    active: data.active ?? true,
    createdAt: now,
    updatedAt: now,
  }),
  (entity, data, now) => ({
    ...entity,
    ...data,
    updatedAt: now,
  }),
);

/**
 * Applies a stock delta (positive to restock, negative to sell). Throws if
 * the resulting stock would go negative so callers can surface a clear
 * "stock insuficiente" error instead of silently corrupting inventory.
 */
async function adjustStock(id: string, delta: number): Promise<Product> {
  const product = await base.get(id);
  if (!product) {
    throw new Error(`Producto ${id} no encontrado`);
  }
  const newStock = product.stock + delta;
  if (newStock < 0) {
    throw new Error(`Stock insuficiente para "${product.name}"`);
  }
  return base.update(id, { stock: newStock });
}

export const productsRepository = { ...base, adjustStock };
