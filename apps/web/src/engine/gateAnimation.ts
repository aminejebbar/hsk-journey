/** Gate animation state machine for the scene 1.3 backdrop (pure, no timers here). */
export type GatePhase = "arriving" | "waiting" | "not_yet" | "opening" | "departed";

export type GateAction =
  | { type: "arrived" }
  | { type: "miss" }
  | { type: "not_yet_done" }
  | { type: "open" }
  | { type: "opened" }
  | { type: "reset"; open?: boolean };

/** Durations in milliseconds; CSS uses the same timings. */
export const GATE_TIMING = {
  /** Car drives up to the closed barrier. */
  arrivalMs: 900,
  /** Small "not yet" reaction after a wrong tone. */
  notYetMs: 700,
  /** Barrier opens (0.55 s) then the car drives away (0.9 s) plus margin. */
  openingMs: 1700,
} as const;

export function gateReducer(phase: GatePhase, action: GateAction): GatePhase {
  switch (action.type) {
    case "arrived":
      return phase === "arriving" ? "waiting" : phase;
    case "miss":
      return phase === "waiting" || phase === "arriving" ? "not_yet" : phase;
    case "not_yet_done":
      return phase === "not_yet" ? "waiting" : phase;
    case "open":
      return phase === "departed" ? "departed" : "opening";
    case "opened":
      return phase === "opening" ? "departed" : phase;
    case "reset":
      return action.open ? "departed" : "arriving";
  }
}

/** Zero duration when the user prefers reduced motion, so states jump to their end. */
export function phaseDuration(ms: number, reducedMotion: boolean): number {
  return reducedMotion ? 0 : ms;
}

/** The barrier is drawn open while opening and after the car has left. */
export function isBarrierOpen(phase: GatePhase): boolean {
  return phase === "opening" || phase === "departed";
}

/** While true, the scene-complete card waits for the animation (input is never blocked). */
export function isAnimationRunning(phase: GatePhase): boolean {
  return phase === "opening";
}
