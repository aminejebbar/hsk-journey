import { beforeEach, describe, expect, it } from "vitest";
import { getItem, initPersistence, removeItem, resetPersistence, setItem } from "./persist";

class MemoryStorage {
  private data = new Map<string, string>();
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
}

let legacy: MemoryStorage;

beforeEach(() => {
  resetPersistence();
  legacy = new MemoryStorage();
  (globalThis as { localStorage?: unknown }).localStorage = legacy;
});

describe("persistence facade", () => {
  it("stores values in memory synchronously", () => {
    expect(getItem("a")).toBeNull();
    setItem("a", "1");
    expect(getItem("a")).toBe("1");
    removeItem("a");
    expect(getItem("a")).toBeNull();
  });

  it("hydrates without IndexedDB and keeps a legacy key when it cannot be persisted", async () => {
    legacy.setItem("hsk-journey:calibration:v1", "skipped");
    await initPersistence();
    expect(getItem("hsk-journey:calibration:v1")).toBe("skipped");
    // IndexedDB is unavailable in Node, so the legacy copy is kept for a later attempt.
    expect(legacy.getItem("hsk-journey:calibration:v1")).toBe("skipped");
  });

  it("does not migrate keys that are not on the migration list", async () => {
    legacy.setItem("hsk-journey:progress:v1", "old");
    await initPersistence();
    expect(getItem("hsk-journey:progress:v1")).toBeNull();
    expect(legacy.getItem("hsk-journey:progress:v1")).toBe("old");
  });

  it("can be reset between tests", async () => {
    setItem("a", "1");
    resetPersistence();
    expect(getItem("a")).toBeNull();
  });
});
