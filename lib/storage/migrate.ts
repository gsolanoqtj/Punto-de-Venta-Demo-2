import { STORAGE_KEYS } from "./storageKeys";
import { storageClient } from "./storageClient";

export const CURRENT_SCHEMA_VERSION = 1;

interface StorageMeta {
  schemaVersion: number;
  seededAt?: string;
}

const DEFAULT_META: StorageMeta = { schemaVersion: 0 };

export function getMeta(): StorageMeta {
  return storageClient.getJSON<StorageMeta>(STORAGE_KEYS.meta, DEFAULT_META);
}

export function setMeta(meta: StorageMeta): void {
  storageClient.setJSON(STORAGE_KEYS.meta, meta);
}

/**
 * No real migrations exist yet at v1; this is the seam future schema
 * changes hook into (add a step per version bump, run them in order).
 */
export function runMigrations(): void {
  const meta = getMeta();
  if (meta.schemaVersion < CURRENT_SCHEMA_VERSION) {
    setMeta({ ...meta, schemaVersion: CURRENT_SCHEMA_VERSION });
  }
}
