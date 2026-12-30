import type { Lesson } from "@hsk-journey/shared";

/** What a step reports when it completes. */
export interface StepOutcome {
  /** Scene effect to trigger, e.g. `open_gate` (from the step's `on_pass`). */
  effect?: string;
  /** True when a speaking try passed; false when the player continued without passing. */
  passed?: boolean;
}

export interface StepProps<TStep> {
  step: TStep;
  lesson: Lesson;
  onDone: (outcome?: StepOutcome) => void;
}
