import { runMigrations } from "./migrate";
import { seedIfNeeded } from "./seed";

export function initStorage(): void {
  if (typeof window === "undefined") return;
  runMigrations();
  seedIfNeeded();
}

export { STORAGE_KEYS } from "./storageKeys";
export { storageClient } from "./storageClient";
