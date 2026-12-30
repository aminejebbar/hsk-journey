import type {
  SayStep as SayStepData,
  SpeakStep as SpeakStepData,
  TraceStep as TraceStepData,
} from "@hsk-journey/shared";
import type { StepProps } from "./types";

type SayStep = SayStepData;
type TraceStep = TraceStepData;
type SpeakStep = SpeakStepData;

export function SayStep({ step, onDone }: StepProps<SayStep>) {
  return (
    <div className="card step-card">
      <p className="step-text">{step.text}</p>
      <div className="button-row">
        <button type="button" className="button button-primary" onClick={() => onDone()}>
          {step.continue_label ?? "Continue"}
        </button>
      </div>
    </div>
  );
}

export function TraceStep({ onDone }: StepProps<TraceStep>) {
  return (
    <div className="card step-card">
      <p className="step-text">Trace step placeholder</p>
      <div className="button-row">
        <button type="button" className="button button-primary" onClick={() => onDone()}>
          Continue
        </button>
      </div>
    </div>
  );
}

export function SpeakStep({ step, onDone }: StepProps<SpeakStep>) {
  return (
    <div className="card step-card">
      <p className="step-text">Speak step placeholder</p>
      <div className="button-row">
        <button type="button" className="button" onClick={() => onDone({ effect: step.on_pass })}>
          No mic
        </button>
        <button
          type="button"
          className="button button-primary"
          onClick={() => onDone({ effect: step.on_pass, passed: true })}
        >
          Continue
        </button>
      </div>
    </div>
  );
}

export function UnsupportedStep({
  step,
  onDone,
}: {
  step: { type: string };
  onDone: StepProps<never>["onDone"];
}) {
  return (
    <div className="card step-card">
      <p className="step-text">This step type ({step.type}) is not part of this slice yet.</p>
      <div className="button-row">
        <button type="button" className="button button-primary" onClick={() => onDone()}>
          Continue
        </button>
      </div>
    </div>
  );
}
