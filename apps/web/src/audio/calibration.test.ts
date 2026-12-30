import { beforeEach, describe, expect, it } from "vitest";
import { clearPitchRange, loadPitchRange, savePitchRange } from "./calibration";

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

describe("pitch range storage", () => {
  it("saves and loads a calibrated range", () => {
    expect(loadPitchRange()).toBeNull();
    savePitchRange({ low: 4, high: 12 });
    expect(loadPitchRange()).toEqual({ low: 4, high: 12 });
  });

  it("clears the saved range", () => {
    savePitchRange({ low: 4, high: 12 });
    clearPitchRange();
    expect(loadPitchRange()).toBeNull();
  });

  it("ignores corrupt or incomplete values", () => {
    globalThis.localStorage.setItem("hsk-journey:voice:v1", "{not json");
    expect(loadPitchRange()).toBeNull();
    globalThis.localStorage.setItem("hsk-journey:voice:v1", JSON.stringify({ low: 4 }));
    expect(loadPitchRange()).toBeNull();
    globalThis.localStorage.setItem(
      "hsk-journey:voice:v1",
      JSON.stringify({ low: "low", high: 12 }),
    );
    expect(loadPitchRange()).toBeNull();
  });
});
