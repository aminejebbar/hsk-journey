import { GATE_VIEWBOX } from "./gateGeometry";

export interface SceneBackdropProps {
  background: string;
  /** Name of the scene effect triggered by a step, e.g. `open_gate`. */
  effect: string | null;
}

/**
 * Decorative scene background. Every visual is inline SVG/CSS using tokens;
 * the background name comes from the lesson JSON. The gate is drawn in a fixed
 * viewBox so it scales down on phones without detaching or clipping the barrier.
 */
export function SceneBackdrop({ background, effect }: SceneBackdropProps) {
  if (background === "security_gate") {
    const open = effect === "open_gate";
    return (
      <div
        className="backdrop backdrop-gate"
        data-open={open ? "true" : "false"}
        aria-hidden="true"
      >
        <svg
          className="gate"
          viewBox={`0 0 ${GATE_VIEWBOX.width} ${GATE_VIEWBOX.height}`}
          preserveAspectRatio="xMidYMid meet"
        >
          <line className="gate-ground" x1="20" y1="180" x2="280" y2="180" />
          <rect className="gate-post" x="60" y="56" width="12" height="124" rx="3" />
          <rect className="gate-post" x="228" y="56" width="12" height="124" rx="3" />
          <circle className="gate-light" cx="150" cy="36" r="8" />
          {/* Hinged at the left post (66, 136); see gateGeometry.ts for the same numbers. */}
          <rect className="gate-arm" x="66" y="131" width="162" height="10" rx="5" />
        </svg>
      </div>
    );
  }
  return <div className="backdrop" aria-hidden="true" />;
}
