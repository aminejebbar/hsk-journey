import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ReviewEvent } from "@hsk-journey/shared";
import {
  clearPassportStamped,
  loadPassportStamped,
  passportStorageKey,
  savePassportStamped,
  stampPassportItems,
} from "./passport";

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

beforeEach(() => {
  (globalThis as { localStorage?: unknown }).localStorage = new MemoryStorage();
});

afterEach(() => {
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

describe("passport stamped state", () => {
  it("remembers that a passport step was stamped, per step key", () => {
    expect(loadPassportStamped("hsk1-l01:1.14:2")).toBe(false);
    savePassportStamped("hsk1-l01:1.14:2");
    expect(loadPassportStamped("hsk1-l01:1.14:2")).toBe(true);
    expect(loadPassportStamped("hsk1-l01:1.14:3")).toBe(false);
    expect(passportStorageKey("hsk1-l01:1.14:2")).toBe("hsk-journey:passport:v1:hsk1-l01:1.14:2");
    clearPassportStamped("hsk1-l01:1.14:2");
    expect(loadPassportStamped("hsk1-l01:1.14:2")).toBe(false);
  });

  it("does nothing without a step key or without storage", () => {
    expect(loadPassportStamped("")).toBe(false);
    savePassportStamped("");
    clearPassportStamped("");
    delete (globalThis as { localStorage?: unknown }).localStorage;
    expect(loadPassportStamped("hsk1-l01:1.14:2")).toBe(false);
    expect(() => savePassportStamped("hsk1-l01:1.14:2")).not.toThrow();
  });
});

describe("stampPassportItems", () => {
  it("sends one review event per item: skill listen, rating good, at the given time", () => {
    const appended: ReviewEvent[] = [];
    const now = new Date("2026-12-30T12:00:00.000Z");
    const events = stampPassportItems(
      ["ma1", "ma2", "ma1_ma5"],
      (event) => appended.push(event),
      now,
    );
    expect(events).toHaveLength(3);
    expect(appended).toEqual(events);
    expect(appended.map((event) => event.item_id)).toEqual(["ma1", "ma2", "ma1_ma5"]);
    for (const event of appended) {
      expect(event.kind).toBe("review");
      expect(event.skill).toBe("listen");
      expect(event.rating).toBe("good");
      expect(event.occurred_at).toBe("2026-12-30T12:00:00.000Z");
    }
    expect(new Set(appended.map((event) => event.id)).size).toBe(3);
  });

  it("stamps nothing for an empty list", () => {
    const appended: ReviewEvent[] = [];
    expect(stampPassportItems([], (event) => appended.push(event))).toEqual([]);
    expect(appended).toEqual([]);
  });
});
