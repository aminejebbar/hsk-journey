import { beforeEach, describe, expect, it } from "vitest";
import { clearSpeakAttempt, loadSpeakAttempt, saveSpeakAttempt } from "./speakAttempt";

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

const stepKey = "hsk1-l01:1.3:2";
const attempt = {
  stepKey,
  phase: "passed" as const,
  triesUsed: 0,
  message: "High and flat: that is tone 1.",
};

describe("speak attempt storage", () => {
  it("saves and loads an attempt for the same step", () => {
    expect(loadSpeakAttempt(stepKey)).toBeNull();
    saveSpeakAttempt(attempt);
    expect(loadSpeakAttempt(stepKey)).toEqual(attempt);
  });

  it("ignores an attempt stored for another step", () => {
    saveSpeakAttempt(attempt);
    expect(loadSpeakAttempt("hsk1-l01:1.3:0")).toBeNull();
  });

  it("clears the stored attempt", () => {
    saveSpeakAttempt(attempt);
    clearSpeakAttempt();
    expect(loadSpeakAttempt(stepKey)).toBeNull();
  });

  it("ignores corrupt or incomplete values", () => {
    globalThis.localStorage.setItem("hsk-journey:speak-attempt:v1", "{not json");
    expect(loadSpeakAttempt(stepKey)).toBeNull();

    globalThis.localStorage.setItem(
      "hsk-journey:speak-attempt:v1",
      JSON.stringify({ stepKey, phase: "idle", triesUsed: 0, message: "x" }),
    );
    expect(loadSpeakAttempt(stepKey)).toBeNull();

    globalThis.localStorage.setItem(
      "hsk-journey:speak-attempt:v1",
      JSON.stringify({ stepKey, phase: "passed", triesUsed: "0", message: "x" }),
    );
    expect(loadSpeakAttempt(stepKey)).toBeNull();

    globalThis.localStorage.setItem(
      "hsk-journey:speak-attempt:v1",
      JSON.stringify({ stepKey, phase: "passed", triesUsed: 0 }),
    );
    expect(loadSpeakAttempt(stepKey)).toBeNull();
  });
});
