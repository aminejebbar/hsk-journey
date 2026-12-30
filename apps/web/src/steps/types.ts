import type { Lesson } from "@hsk-journey/shared";

/** What a step reports when it completes. */
export interface StepOutcome {
  /** Scene effect to trigger, e.g. `open_gate` (from the step's `on_pass`). */
  effect?: string;
  /** True when a speaking try passed; false when the player continued without passing. */
  passed?: boolean;
}

/**
 * Transient signal from a step to the scene, emitted at verdict time before the
 * step completes, so the backdrop can react (open the gate, "not yet" nudge).
 */
export type StepSignal = "pass" | "miss" | "open_anyway";

export interface StepProps<TStep> {
  step: TStep;
  lesson: Lesson;
  /** lessonId:sceneId:stepIndex, for steps that persist per-step state across reloads. */
  stepKey?: string;
  onDone: (outcome?: StepOutcome) => void;
  /** Optional: used by steps that drive a scene reaction before completing. */
  onSignal?: (signal: StepSignal) => void;
}
