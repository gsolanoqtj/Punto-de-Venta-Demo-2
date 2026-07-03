import { storageClient } from "@/lib/storage/storageClient";
import { STORAGE_KEYS } from "@/lib/storage/storageKeys";
import type { AppSettings } from "@/types/domain";

const DEFAULT_SETTINGS: AppSettings = {};

async function get(): Promise<AppSettings> {
  return storageClient.getJSON<AppSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
}

async function update(data: Partial<AppSettings>): Promise<AppSettings> {
  const current = await get();
  const updated = { ...current, ...data };
  storageClient.setJSON(STORAGE_KEYS.settings, updated);
  return updated;
}

export const settingsRepository = { get, update };
