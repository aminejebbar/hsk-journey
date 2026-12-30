import type { RecapStep as RecapStepData } from "@hsk-journey/shared";
import type { StepProps } from "./types";

/** Short end-of-block card. Informational only; Continue always moves on. */
export function RecapStep({ step, onDone }: StepProps<RecapStepData>) {
  return (
    <div className="card step-card recap">
      <p className="speaker">{step.title ?? "Block recap"}</p>
      <p className="step-text">{step.text}</p>
      <div className="button-row">
        <button type="button" className="button button-primary" onClick={() => onDone()}>
          {step.continue_label ?? "Continue"}
        </button>
      </div>
    </div>
  );
}
