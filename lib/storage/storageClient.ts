function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function getJSON<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error(`No se pudo leer "${key}" de localStorage`, error);
    return fallback;
  }
}

function setJSON<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`No se pudo escribir "${key}" en localStorage`, error);
  }
}

export const storageClient = { getJSON, setJSON };
