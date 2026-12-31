import { describe, expect, it } from "vitest";
import {
  CURVE_HEIGHT,
  CURVE_PADDING,
  CURVE_WIDTH,
  curvePath,
  curveScale,
  semitoneToY,
  timeToX,
  tone1TargetLevel,
} from "./pitchCurveMath";

const sample = (timeMs: number, semitone: number) => ({ timeMs, semitone });

describe("curveScale", () => {
  it("uses a minimum span for empty input", () => {
    const scale = curveScale([], 1500);
    expect(scale.maxSemitone - scale.minSemitone).toBe(4);
    expect(scale.durationMs).toBe(1500);
  });

  it("keeps a flat contour readable", () => {
    const scale = curveScale([5, 5], 1500);
    expect(scale.maxSemitone - scale.minSemitone).toBeCloseTo(4.8);
  });

  it("fits the values with a margin", () => {
    const scale = curveScale([4, 12], 1500);
    expect(scale.minSemitone).toBeLessThan(4);
    expect(scale.maxSemitone).toBeGreaterThan(12);
  });
});

describe("coordinates", () => {
  it("maps time to x from the left padding to the right padding", () => {
    const scale = curveScale([], 1500);
    expect(timeToX(0, scale)).toBeCloseTo(CURVE_PADDING);
    expect(timeToX(1500, scale)).toBeCloseTo(CURVE_WIDTH - CURVE_PADDING);
    expect(timeToX(750, scale)).toBeCloseTo(CURVE_WIDTH / 2);
    expect(timeToX(9999, scale)).toBeCloseTo(CURVE_WIDTH - CURVE_PADDING);
  });

  it("maps higher pitch to a smaller y", () => {
    const scale = curveScale([], 1500);
    expect(semitoneToY(scale.maxSemitone, scale)).toBeCloseTo(CURVE_PADDING);
    expect(semitoneToY(scale.minSemitone, scale)).toBeCloseTo(CURVE_HEIGHT - CURVE_PADDING);
    expect(semitoneToY(2, scale)).toBeLessThan(semitoneToY(-2, scale));
  });
});

describe("curvePath", () => {
  it("returns an empty string without samples", () => {
    expect(curvePath([], curveScale([], 1500))).toBe("");
  });

  it("starts with M and continues with L for each sample", () => {
    const samples = [sample(100, 13), sample(500, 13.5), sample(900, 12.5)];
    const path = curvePath(samples, curveScale([12.5, 13.5], 1500));
    expect(path.startsWith("M ")).toBe(true);
    expect(path.match(/L /g)).toHaveLength(2);
  });
});

describe("tone1TargetLevel", () => {
  it("uses the upper part of a calibrated range", () => {
    expect(tone1TargetLevel({ low: 4, high: 12 }, [])).toBeCloseTo(9.6);
  });

  it("falls back to where the learner started when no range is known", () => {
    const samples = [
      sample(0, 8),
      sample(100, 10),
      sample(200, 12),
      sample(300, 5),
      sample(400, 5),
      sample(500, 5),
    ];
    expect(tone1TargetLevel(null, samples)).toBeCloseTo(9);
  });

  it("returns null without a range or samples", () => {
    expect(tone1TargetLevel(null, [])).toBeNull();
    expect(tone1TargetLevel({ low: 5, high: 5 }, [])).toBeNull();
  });
});
