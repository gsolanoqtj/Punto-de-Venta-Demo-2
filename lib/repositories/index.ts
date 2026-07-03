import { brandsRepository } from "./brandsRepository";
import { categoriesRepository } from "./categoriesRepository";
import { clientsRepository } from "./clientsRepository";
import { productsRepository } from "./productsRepository";
import { salesRepository } from "./salesRepository";
import { settingsRepository } from "./settingsRepository";

/**
 * Single factory/singleton for all data access. When a real backend API
 * replaces localStorage, this is the only file that needs to change —
 * swap each entry for an httpRepository implementation of the same shape.
 */
export const repositories = {
  brands: brandsRepository,
  categories: categoriesRepository,
  products: productsRepository,
  clients: clientsRepository,
  sales: salesRepository,
  settings: settingsRepository,
};

export { brandsRepository } from "./brandsRepository";
export type { BrandCreateInput, BrandUpdateInput } from "./brandsRepository";
export { categoriesRepository } from "./categoriesRepository";
export type { CategoryCreateInput, CategoryUpdateInput } from "./categoriesRepository";
export { productsRepository } from "./productsRepository";
export type { ProductCreateInput, ProductUpdateInput } from "./productsRepository";
export { clientsRepository } from "./clientsRepository";
export type { ClientCreateInput, ClientUpdateInput } from "./clientsRepository";
export { salesRepository } from "./salesRepository";
export type { AbonoInput, SaleCreateInput } from "./salesRepository";
export { settingsRepository } from "./settingsRepository";
