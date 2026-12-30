/**
 * Geometry of the security gate drawing, in SVG viewBox units (0 0 300 200).
 * The barrier arm is hinged on the left post and rotates up by GATE_OPEN_ANGLE_DEG.
 * Keep these numbers in sync with the SVG in SceneBackdrop.tsx and the
 * transform-origin in base.css.
 */
export const GATE_VIEWBOX = { width: 300, height: 200 } as const;
export const GATE_HINGE = { x: 66, y: 136 } as const;
export const GATE_ARM = { length: 162, thickness: 10 } as const;
export const GATE_OPEN_ANGLE_DEG = -50;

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
