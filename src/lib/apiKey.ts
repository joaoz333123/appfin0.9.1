const STORAGE_KEY = "appfin/api-key";

export function readStoredApiKey(): string | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }
  return window.localStorage.getItem(STORAGE_KEY) ?? undefined;
}

export function persistApiKey(value: string) {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, value.trim());
}

export function clearStoredApiKey() {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(STORAGE_KEY);
}
