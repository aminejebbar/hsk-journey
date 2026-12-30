// Synchronous key-value facade backed by IndexedDB (store "kv").
//
// Values are kept in memory so the rest of the app stays synchronous: reads hit
// memory, writes update memory immediately and are persisted to IndexedDB
// best-effort. `initPersistence()` is awaited once at startup (main.tsx) to
// hydrate memory from IndexedDB and migrate legacy localStorage keys, so
// progress saved by earlier builds is not lost.
import { KV_STORE, deleteRecord, getAllEntries, putRecord } from "./idb";

/** Keys written to localStorage by earlier builds; migrated once to IndexedDB. */
export const LEGACY_LOCAL_KEYS = [
  "hsk-journey:progress:v2",
  "hsk-journey:voice:v1",
  "hsk-journey:calibration:v1",
  "hsk-journey:speak-attempt:v1",
] as const;

const memory = new Map<string, string>();
let hydrated = false;

function legacyStorage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/** Read a value from the in-memory store (hydrated from IndexedDB at startup). */
export function getItem(key: string): string | null {
  return memory.get(key) ?? null;
}

/** Write a value: memory now, IndexedDB best-effort once persistence is hydrated. */
export function setItem(key: string, value: string): void {
  memory.set(key, value);
  if (hydrated) void putRecord(KV_STORE, value, key).catch(() => {});
}

/** Remove a value: memory now, IndexedDB best-effort once persistence is hydrated. */
export function removeItem(key: string): void {
  memory.delete(key);
  if (hydrated) void deleteRecord(KV_STORE, key).catch(() => {});
}

/**
 * Hydrate the in-memory store from IndexedDB and migrate legacy localStorage
 * keys. When both stores hold a key, IndexedDB wins. A legacy key is removed
 * from localStorage only once its value is safely in IndexedDB (or was already
 * there), so a failed migration never loses data. Never rejects: without
 * IndexedDB the app keeps working with in-memory storage only.
 */
export async function initPersistence(): Promise<void> {
  if (hydrated) return;
  try {
    const entries = await getAllEntries<string>(KV_STORE);
    for (const { key, value } of entries) {
      if (typeof key === "string" && typeof value === "string") memory.set(key, value);
    }
  } catch {
    // IndexedDB unavailable: memory-only mode.
  }

  const legacy = legacyStorage();
  for (const key of LEGACY_LOCAL_KEYS) {
    let old: string | null = null;
    try {
      old = legacy?.getItem(key) ?? null;
    } catch {
      // Treat an unreadable legacy store as absent.
    }
    if (old === null) continue;
    if (!memory.has(key)) {
      memory.set(key, old);
      try {
        await putRecord(KV_STORE, old, key);
      } catch {
        // Could not persist: keep the legacy key for a later attempt.
        continue;
      }
    }
    try {
      legacy?.removeItem(key);
    } catch {
      // Ignore: the value is already in IndexedDB.
    }
  }
  hydrated = true;
}

/** Test helper: forget the in-memory store and return to the un-hydrated state. */
export function resetPersistence(): void {
  memory.clear();
  hydrated = false;
}
