/**
 * Geometry of the security gate and car drawing, in SVG viewBox units (0 0 300 200).
 * The barrier arm is hinged on the left post and rotates up by GATE_OPEN_ANGLE_DEG.
 * Keep these numbers in sync with the SVG in SceneBackdrop.tsx and the
 * transform-origin / keyframes in base.css.
 */
export const GATE_VIEWBOX = { width: 300, height: 200 } as const;
export const GATE_GROUND_Y = 184;
export const GATE_HINGE = { x: 152, y: 132 } as const;
export const GATE_ARM = { length: 116, thickness: 9 } as const;
export const GATE_OPEN_ANGLE_DEG = -50;
export const GATE_POST_LEFT = { x: 140, y: 64, width: 12, height: 120 } as const;
export const GATE_POST_RIGHT = { x: 268, y: 64, width: 12, height: 120 } as const;
export const GATE_LIGHT = { cx: 210, cy: 44, r: 7 } as const;

/** Parked car (to the left of the closed barrier); the cabin rises 12 units above the body. */
export const CAR = {
  parkedX: 46,
  parkedY: 148,
  bodyWidth: 76,
  bodyHeight: 24,
  cabinHeight: 12,
  wheelRadius: 7,
  wheelCenterY: 26,
} as const;

export interface GatePoint {
  x: number;
  y: number;
}

/** Far end of the barrier arm for a rotation angle in degrees (negative lifts it up). */
export function gateArmEnd(angleDeg: number): GatePoint {
  const radians = (angleDeg * Math.PI) / 180;
  return {
    x: GATE_HINGE.x + GATE_ARM.length * Math.cos(radians),
    y: GATE_HINGE.y + GATE_ARM.length * Math.sin(radians),
  };
}

/** The two corners of the arm's far end, thickness included. */
export function gateArmEndCorners(angleDeg: number): [GatePoint, GatePoint] {
  const radians = (angleDeg * Math.PI) / 180;
  const half = GATE_ARM.thickness / 2;
  const offsetX = -Math.sin(radians) * half;
  const offsetY = Math.cos(radians) * half;
  const end = gateArmEnd(angleDeg);
  return [
    { x: end.x + offsetX, y: end.y + offsetY },
    { x: end.x - offsetX, y: end.y - offsetY },
  ];
}

/** True when the whole arm stays inside the viewBox for the given angle. */
export function gateArmFitsInViewBox(angleDeg: number): boolean {
  return gateArmEndCorners(angleDeg).every(
    (corner) =>
      corner.x >= 0 &&
      corner.x <= GATE_VIEWBOX.width &&
      corner.y >= 0 &&
      corner.y <= GATE_VIEWBOX.height,
  );
}
