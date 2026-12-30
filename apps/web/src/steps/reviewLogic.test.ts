import { describe, expect, it } from "vitest";
import { reviewOrder } from "./reviewLogic";

function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("reviewOrder", () => {
  it("returns every exercise index once, shuffled, when the pool fits under max", () => {
    const order = reviewOrder(6, 8, seeded(11));
    expect([...order].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(order).not.toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("caps the review at max exercises without repeating any", () => {
    for (let seed = 1; seed <= 10; seed++) {
      const order = reviewOrder(12, 8, seeded(seed));
      expect(order).toHaveLength(8);
      expect(new Set(order).size).toBe(8);
      expect(order.every((index) => index >= 0 && index < 12)).toBe(true);
    }
  });

  it("handles an empty pool and a zero cap", () => {
    expect(reviewOrder(0, 8)).toEqual([]);
    expect(reviewOrder(5, 0)).toEqual([]);
  });
});
