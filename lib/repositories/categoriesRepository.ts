import { STORAGE_KEYS } from "@/lib/storage/storageKeys";
import type { Category } from "@/types/domain";
import { createLocalStorageCrudRepository } from "./localStorageCrud";

export interface CategoryCreateInput {
  name: string;
  description?: string;
  active?: boolean;
}

export type CategoryUpdateInput = Partial<CategoryCreateInput>;

export const categoriesRepository = createLocalStorageCrudRepository<
  Category,
  CategoryCreateInput,
  CategoryUpdateInput
>(
  STORAGE_KEYS.categories,
  (id, data, now) => ({
    id,
    name: data.name,
    description: data.description,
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
