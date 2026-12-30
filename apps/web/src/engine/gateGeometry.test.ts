import { describe, expect, it } from "vitest";
import {
  CAR,
  GATE_ARM,
  GATE_GROUND_Y,
  GATE_HINGE,
  GATE_OPEN_ANGLE_DEG,
  GATE_POST_LEFT,
  GATE_POST_RIGHT,
  GATE_VIEWBOX,
  gateArmEnd,
  gateArmEndCorners,
  gateArmFitsInViewBox,
} from "./gateGeometry";

describe("gate and car geometry", () => {
  it("hinges the arm on the left post and reaches the right post when closed", () => {
    expect(GATE_HINGE.x).toBeGreaterThanOrEqual(GATE_POST_LEFT.x);
    expect(GATE_HINGE.x).toBeLessThanOrEqual(GATE_POST_LEFT.x + GATE_POST_LEFT.width);
    const closed = gateArmEnd(0);
    expect(closed.y).toBe(GATE_HINGE.y);
    expect(closed.x).toBe(GATE_POST_RIGHT.x);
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
    expect(open.y).toBeLessThan(GATE_HINGE.y - 70);
    expect(open.x).toBeGreaterThan(GATE_HINGE.x);
  });

  it("parks the car to the left of the closed barrier, wheels on the ground", () => {
    const carRight = CAR.parkedX + CAR.bodyWidth;
    expect(carRight).toBeLessThan(GATE_POST_LEFT.x);
    const wheelsBottom = CAR.parkedY + CAR.wheelCenterY + CAR.wheelRadius;
    expect(wheelsBottom).toBeLessThanOrEqual(GATE_GROUND_Y + 1);
    expect(CAR.parkedX).toBeGreaterThanOrEqual(0);
  });
});
