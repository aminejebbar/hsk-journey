import { useState } from "react";
import type { ReviewStep as ReviewStepData } from "@hsk-journey/shared";
import { ProgressBar } from "../components/ProgressBar";
import { reviewOrder } from "./reviewLogic";
import {
  clearReviewProgress,
  loadReviewProgress,
  saveReviewProgress,
  type ReviewProgress,
} from "./reviewProgress";
import { StepView } from "./StepView";
import type { StepProps } from "./types";

/**
 * End-of-lesson review: runs up to `max` of the exercises defined in the step,
 * in a shuffled order, one after the other. Each exercise is a normal step
 * component with its own feedback. No score; every exercise can be finished.
 * Order and position are saved per step key so a reload resumes the review
 * instead of restarting finished exercises and recording their events again.
 */
export function ReviewStep({ step, lesson, stepKey = "", onDone }: StepProps<ReviewStepData>) {
  const exercises = step.exercises ?? [];
  const [progress, setProgress] = useState<ReviewProgress>(() => {
    const saved = loadReviewProgress(stepKey, exercises.length);
    if (saved) return saved;
    const fresh: ReviewProgress = {
      order: reviewOrder(exercises.length, step.max),
      position: 0,
    };
    saveReviewProgress(stepKey, fresh);
    return fresh;
  });
  const { order, position } = progress;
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
      clearReviewProgress(stepKey);
      onDone();
      return;
    }
    const next: ReviewProgress = { order, position: position + 1 };
    saveReviewProgress(stepKey, next);
    setProgress(next);
  }

  return (
    <div className="review">
      <div className="exercise-progress">
        <ProgressBar label="Review progress" value={position + 1} max={total} />
        <p className="muted review-progress">
          Review {position + 1} of {total}
        </p>
      </div>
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
