import { runMigrations } from "./migrate";
import { seedIfNeeded } from "./seed";
import { STORAGE_KEYS } from "./storageKeys";

export function initStorage(): void {
  if (typeof window === "undefined") return;
  runMigrations();
  seedIfNeeded();
}

export function resetDemoData(): void {
  if (typeof window === "undefined") return;
  Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.removeItem(key));
  window.location.reload();
}

export { STORAGE_KEYS } from "./storageKeys";
export { storageClient } from "./storageClient";
