import { describe, expect, it } from "vitest";
import { evaluateTrace, type TracePoint } from "./traceMath";

function line(from: TracePoint, to: TracePoint, steps = 20): TracePoint[] {
  const points: TracePoint[] = [];
  for (let index = 0; index <= steps; index += 1) {
    const t = index / steps;
    points.push({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t });
  }
  return points;
}

describe("evaluateTrace", () => {
  it("accepts a steady horizontal stroke for the flat shape", () => {
    expect(evaluateTrace(line({ x: 30, y: 60 }, { x: 270, y: 62 }), "flat").ok).toBe(true);
  });

  it("rejects a slanted stroke for the flat shape", () => {
    expect(evaluateTrace(line({ x: 30, y: 30 }, { x: 270, y: 95 }), "flat").ok).toBe(false);
  });

  it("rejects a stroke that is too short", () => {
    expect(evaluateTrace(line({ x: 100, y: 60 }, { x: 150, y: 60 }), "flat").ok).toBe(false);
    expect(evaluateTrace([{ x: 100, y: 60 }], "flat").ok).toBe(false);
  });

  it("checks rising, falling and dipping shapes", () => {
    expect(evaluateTrace(line({ x: 30, y: 90 }, { x: 270, y: 30 }), "rise").ok).toBe(true);
    expect(evaluateTrace(line({ x: 30, y: 30 }, { x: 270, y: 90 }), "rise").ok).toBe(false);
    expect(evaluateTrace(line({ x: 30, y: 30 }, { x: 270, y: 90 }), "fall").ok).toBe(true);
    expect(evaluateTrace(line({ x: 30, y: 90 }, { x: 270, y: 30 }), "fall").ok).toBe(false);

    const dip: TracePoint[] = [];
    for (let index = 0; index <= 40; index += 1) {
      const t = index / 40;
      dip.push({ x: 30 + 240 * t, y: 35 + 60 * Math.sin(Math.PI * t) });
    }
    expect(evaluateTrace(dip, "dip").ok).toBe(true);
    expect(evaluateTrace(line({ x: 30, y: 60 }, { x: 270, y: 60 }), "dip").ok).toBe(false);
  });
});
