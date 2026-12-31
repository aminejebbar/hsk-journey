import type { ImplementedStepType, Lesson, Step } from "@hsk-journey/shared";
import { CalibrateStep } from "./CalibrateStep";
import { ListenChooseStep } from "./ListenChooseStep";
import { PassportStep } from "./PassportStep";
import { RecapStep } from "./RecapStep";
import { ReviewStep } from "./ReviewStep";
import { SayStep } from "./SayStep";
import { SpeakStep } from "./SpeakStep";
import { TraceStep } from "./TraceStep";
import type { StepOutcome, StepSignal } from "./types";

export interface StepViewProps {
  step: Step;
  lesson: Lesson;
  stepKey?: string;
  onDone: (outcome?: StepOutcome) => void;
  onSignal?: (signal: StepSignal) => void;
}

/** Registry: one component per step type. Content never chooses components directly. */
export function StepView({ step, lesson, stepKey, onDone, onSignal }: StepViewProps) {
  switch (step.type) {
    case "say":
      return <SayStep step={step} lesson={lesson} onDone={onDone} />;
    case "trace":
      return <TraceStep step={step} lesson={lesson} onDone={onDone} />;
    case "speak":
      return (
        <SpeakStep
          step={step}
          lesson={lesson}
          stepKey={stepKey}
          onDone={onDone}
          onSignal={onSignal}
        />
      );
    case "calibrate":
      return <CalibrateStep step={step} lesson={lesson} onDone={onDone} />;
    case "listen_choose":
      return <ListenChooseStep step={step} lesson={lesson} onDone={onDone} />;
    case "review":
      return <ReviewStep step={step} lesson={lesson} stepKey={stepKey} onDone={onDone} />;
    case "passport":
      return <PassportStep step={step} lesson={lesson} stepKey={stepKey} onDone={onDone} />;
    case "recap":
      return <RecapStep step={step} lesson={lesson} onDone={onDone} />;
    default: {
      // Compile-time guard: every type listed in IMPLEMENTED_STEP_TYPES must be
      // handled by a case above. If one is added there without a component here,
      // `step.type` is no longer assignable to `unimplemented` and typecheck fails.
      const unimplemented: Exclude<Step["type"], ImplementedStepType> = step.type;
      return (
        <div className="card step-card">
          <p className="step-text">
            This step type ({unimplemented}) is not part of this slice yet.
          </p>
          <div className="button-row">
            <button type="button" className="button button-primary" onClick={() => onDone()}>
              Continue
            </button>
          </div>
        </div>
      );
    }
  }
}

export type { StepOutcome };
