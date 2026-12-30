import { isBarrierOpen, type GatePhase } from "./gateAnimation";
import {
  CAR,
  GATE_ARM,
  GATE_GROUND_Y,
  GATE_HINGE,
  GATE_LIGHT,
  GATE_POST_LEFT,
  GATE_POST_RIGHT,
  GATE_VIEWBOX,
} from "./gateGeometry";

export interface SceneBackdropProps {
  background: string;
  /** Animation state of the security gate (scene 1.3). Ignored by other backgrounds. */
  phase: GatePhase;
}

/**
 * Decorative scene backdrop. Everything is inline SVG + CSS using theme tokens;
 * the background name comes from the lesson JSON. The gate and car art is
 * isolated here so it can be replaced at M8 without touching the engine.
 */
export function SceneBackdrop({ background, phase }: SceneBackdropProps) {
  if (background === "security_gate") {
    return (
      <div
        className="backdrop backdrop-gate"
        data-phase={phase}
        data-open={isBarrierOpen(phase) ? "true" : "false"}
        aria-hidden="true"
      >
        <svg
          className="gate"
          viewBox={`0 0 ${GATE_VIEWBOX.width} ${GATE_VIEWBOX.height}`}
          preserveAspectRatio="xMidYMid meet"
        >
          <line
            className="gate-ground"
            x1="8"
            y1={GATE_GROUND_Y}
            x2={GATE_VIEWBOX.width - 8}
            y2={GATE_GROUND_Y}
          />
          <rect
            className="gate-post"
            x={GATE_POST_LEFT.x}
            y={GATE_POST_LEFT.y}
            width={GATE_POST_LEFT.width}
            height={GATE_POST_LEFT.height}
            rx="3"
          />
          <rect
            className="gate-post"
            x={GATE_POST_RIGHT.x}
            y={GATE_POST_RIGHT.y}
            width={GATE_POST_RIGHT.width}
            height={GATE_POST_RIGHT.height}
            rx="3"
          />
          <circle className="gate-light" cx={GATE_LIGHT.cx} cy={GATE_LIGHT.cy} r={GATE_LIGHT.r} />
          {/* Barrier arm hinged at the left post; see gateGeometry.ts for the same numbers. */}
          <rect
            className="gate-arm"
            x={GATE_HINGE.x}
            y={GATE_HINGE.y - GATE_ARM.thickness / 2}
            width={GATE_ARM.length}
            height={GATE_ARM.thickness}
            rx={GATE_ARM.thickness / 2}
          />
          {/* Original car art: parked to the left of the barrier, animated by CSS per phase. */}
          <g transform={`translate(${CAR.parkedX} ${CAR.parkedY})`}>
            <g className="gate-car">
              <rect
                className="car-body"
                x="0"
                y="0"
                width={CAR.bodyWidth}
                height={CAR.bodyHeight}
                rx="7"
              />
              <path className="car-cabin" d="M 16 0 L 24 -12 H 52 L 62 0 Z" />
              <rect className="car-window" x="27" y="-9" width="20" height="8" rx="2" />
              <circle className="car-wheel" cx="18" cy={CAR.wheelCenterY} r={CAR.wheelRadius} />
              <circle className="car-wheel" cx="58" cy={CAR.wheelCenterY} r={CAR.wheelRadius} />
            </g>
          </g>
        </svg>
      </div>
    );
  }
  // Backgrounds without dedicated art render nothing: no empty placeholder box.
  return null;
}
