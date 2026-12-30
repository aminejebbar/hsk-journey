import { describe, expect, it } from "vitest";
import {
  GATE_ARM,
  GATE_HINGE,
  GATE_OPEN_ANGLE_DEG,
  GATE_VIEWBOX,
  gateArmEnd,
  gateArmEndCorners,
  gateArmFitsInViewBox,
} from "./gateGeometry";

describe("gate geometry", () => {
  it("keeps the arm attached to the left post: hinge sits on the left post, closed arm reaches the right post", () => {
    expect(GATE_HINGE.x).toBeGreaterThanOrEqual(60);
    expect(GATE_HINGE.x).toBeLessThanOrEqual(72);
    const closed = gateArmEnd(0);
    expect(closed.y).toBe(GATE_HINGE.y);
    // Right post starts at x = 228; the closed barrier touches it.
    expect(closed.x).toBe(228);
    expect(GATE_HINGE.x + GATE_ARM.length).toBe(closed.x);
  });

  it("keeps the whole arm inside the viewBox when closed and when open", () => {
    expect(gateArmFitsInViewBox(0)).toBe(true);
    expect(gateArmFitsInViewBox(GATE_OPEN_ANGLE_DEG)).toBe(true);
    for (const corner of gateArmEndCorners(GATE_OPEN_ANGLE_DEG)) {
      expect(corner.x).toBeGreaterThanOrEqual(0);
      expect(corner.x).toBeLessThanOrEqual(GATE_VIEWBOX.width);
      expect(corner.y).toBeGreaterThanOrEqual(0);
      expect(corner.y).toBeLessThanOrEqual(GATE_VIEWBOX.height);
    }
  });

  it("lifts the arm upwards when open", () => {
    const open = gateArmEnd(GATE_OPEN_ANGLE_DEG);
    expect(open.y).toBeLessThan(GATE_HINGE.y - 100);
    expect(open.x).toBeGreaterThan(GATE_HINGE.x);
  });
});
