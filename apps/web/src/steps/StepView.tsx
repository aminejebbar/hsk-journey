import type { Lesson, Step } from "@hsk-journey/shared";
import { SayStep, SpeakStep, TraceStep, UnsupportedStep } from "./PlaceholderSteps";
import type { StepOutcome } from "./types";

export interface StepViewProps {
  step: Step;
  lesson: Lesson;
  onDone: (outcome?: StepOutcome) => void;
}

/** Registry: one component per step type. Content never chooses components directly. */
export function StepView({ step, lesson, onDone }: StepViewProps) {
  switch (step.type) {
    case "say":
      return <SayStep step={step} lesson={lesson} onDone={onDone} />;
    case "trace":
      return <TraceStep step={step} lesson={lesson} onDone={onDone} />;
    case "speak":
      return <SpeakStep step={step} lesson={lesson} onDone={onDone} />;
    default:
      return <UnsupportedStep step={step} onDone={onDone} />;
  }
}

export type { StepOutcome };
