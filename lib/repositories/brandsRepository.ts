import { STORAGE_KEYS } from "@/lib/storage/storageKeys";
import type { Brand } from "@/types/domain";
import { createLocalStorageCrudRepository } from "./localStorageCrud";

export interface BrandCreateInput {
  name: string;
  description?: string;
  active?: boolean;
}

export type BrandUpdateInput = Partial<BrandCreateInput>;

export const brandsRepository = createLocalStorageCrudRepository<
  Brand,
  BrandCreateInput,
  BrandUpdateInput
>(
  STORAGE_KEYS.brands,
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
