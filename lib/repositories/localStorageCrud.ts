import { generateId } from "@/lib/services/id";
import { storageClient } from "@/lib/storage/storageClient";
import type { CrudRepository } from "./types";

interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Shared CRUD implementation for the simple domain entities (Brand,
 * Category, Product, Client). Sales are intentionally not built on top of
 * this — they're create-only/immutable with bespoke fields (correlativo,
 * abonos) that don't fit this generic shape.
 */
export function createLocalStorageCrudRepository<
  T extends BaseEntity,
  TCreate,
  TUpdate = Partial<TCreate>,
>(
  storageKey: string,
  buildEntity: (id: string, data: TCreate, now: string) => T,
  applyUpdate: (entity: T, data: TUpdate, now: string) => T,
): CrudRepository<T, TCreate, TUpdate> {
  function readAll(): T[] {
    return storageClient.getJSON<T[]>(storageKey, []);
  }
  function writeAll(items: T[]): void {
    storageClient.setJSON(storageKey, items);
  }

  return {
    async list() {
      return readAll();
    },
    async get(id) {
      return readAll().find((item) => item.id === id) ?? null;
    },
    async create(data) {
      const now = new Date().toISOString();
      const entity = buildEntity(generateId(), data, now);
      const items = readAll();
      items.push(entity);
      writeAll(items);
      return entity;
    },
    async update(id, data) {
      const items = readAll();
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) {
        throw new Error(`No se encontró el registro con id ${id} en ${storageKey}`);
      }
      const now = new Date().toISOString();
      const updated = applyUpdate(items[index], data, now);
      items[index] = updated;
      writeAll(items);
      return updated;
    },
    async remove(id) {
      writeAll(readAll().filter((item) => item.id !== id));
    },
  };
}
