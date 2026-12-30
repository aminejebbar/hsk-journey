import { useState } from "react";
import type { ReviewStep as ReviewStepData } from "@hsk-journey/shared";
import { reviewOrder } from "./reviewLogic";
import { StepView } from "./StepView";
import type { StepProps } from "./types";

/**
 * End-of-lesson review: runs up to `max` of the exercises defined in the step,
 * in a shuffled order, one after the other. Each exercise is a normal step
 * component with its own feedback. No score; every exercise can be finished.
 */
export function ReviewStep({ step, lesson, stepKey = "", onDone }: StepProps<ReviewStepData>) {
  const exercises = step.exercises ?? [];
  const [order] = useState(() => reviewOrder(exercises.length, step.max));
  const [position, setPosition] = useState(0);
  const exerciseIndex = order[position];

  if (exerciseIndex === undefined) {
    return (
      <div className="card step-card">
        <p className="step-text">This review has no exercises yet.</p>
        <div className="button-row">
          <button type="button" className="button button-primary" onClick={() => onDone()}>
            Continue
          </button>
        </div>
      </div>
    );
  }

  const exercise = exercises[exerciseIndex];
  if (!exercise) return null;
  const total = order.length;

  function handleDone() {
    if (position + 1 >= total) {
      onDone();
      return;
    }
    setPosition((current) => current + 1);
  }

  return (
    <div className="review">
      <p className="muted review-progress">
        Review {position + 1} of {total}
      </p>
      <StepView
        key={`${stepKey}:${position}`}
        step={exercise}
        lesson={lesson}
        stepKey={`${stepKey}:review:${exerciseIndex}`}
        onDone={handleDone}
      />
    </div>
  );
}
