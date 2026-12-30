import { useCallback, useEffect, useState } from "react";
import type { Lesson } from "@hsk-journey/shared";
import { clearPitchRange } from "../audio/calibration";
import { StepView, type StepOutcome } from "../steps/StepView";
import { appendEventSafe, makeProgressEvent } from "../storage/events";
import { SceneBackdrop } from "./SceneBackdrop";
import { clearCursor, firstCursor, loadCursor, saveCursor, type Cursor } from "./progress";

export interface SceneEngineProps {
  lesson: Lesson;
}

/**
 * Data-driven scene engine: reads scenes and steps from the lesson JSON and
 * renders one step at a time. It knows nothing about specific step types; the
 * step registry in StepView maps each type to a component.
 */
export function SceneEngine({ lesson }: SceneEngineProps) {
  const [cursor, setCursor] = useState<Cursor>(() => loadCursor(lesson));
  const [effect, setEffect] = useState<string | null>(null);

  useEffect(() => {
    saveCursor(cursor);
  }, [cursor]);

  const scene =
    lesson.scenes.find((candidate) => candidate.id === cursor.sceneId) ?? lesson.scenes[0];
  if (!scene) throw new Error(`Lesson ${lesson.lesson_id} has no scenes`);

  const stepCount = scene.steps.length;
  const step = cursor.stepIndex < stepCount ? scene.steps[cursor.stepIndex] : undefined;
  const sceneFinished = step === undefined;

  const handleDone = useCallback(
    (outcome: StepOutcome = {}) => {
      if (outcome.effect) setEffect(outcome.effect);
      const nextIndex = cursor.stepIndex + 1;
      if (nextIndex < scene.steps.length) {
        setCursor({ ...cursor, stepIndex: nextIndex });
        return;
      }
      const nextScene = scene.next
        ? lesson.scenes.find((candidate) => candidate.id === scene.next)
        : undefined;
      if (nextScene) {
        setCursor({ lessonId: lesson.lesson_id, sceneId: nextScene.id, stepIndex: 0 });
        return;
      }
      if (cursor.stepIndex < scene.steps.length) {
        appendEventSafe(makeProgressEvent(lesson.lesson_id, scene.id));
      }
      setCursor({ ...cursor, stepIndex: scene.steps.length });
    },
    [cursor, lesson, scene],
  );

  /** Restart the whole lesson from the first scene and forget the calibrated range, so calibration can be redone. */
  const restartLesson = useCallback(() => {
    clearCursor();
    clearPitchRange();
    setEffect(null);
    setCursor(firstCursor(lesson));
  }, [lesson]);

  return (
    <section className="scene" data-scene={scene.id} data-background={scene.background}>
      <SceneBackdrop background={scene.background} effect={effect} />
      <div className="scene-content">
        <div className="scene-header">
          <p className="scene-label">Scene {scene.id}</p>
          <button type="button" className="button button-small" onClick={restartLesson}>
            Restart lesson
          </button>
        </div>
        {step ? (
          <StepView
            key={`${scene.id}:${cursor.stepIndex}`}
            step={step}
            lesson={lesson}
            onDone={handleDone}
          />
        ) : (
          <div className="card step-card">
            <h2 className="step-title">{sceneFinished ? `Scene ${scene.id} complete` : ""}</h2>
            <p>
              {effect === "open_gate"
                ? "The security gate opens. Next stop: tone 2."
                : "You reached the end of this scene."}
            </p>
            <div className="button-row">
              <button type="button" className="button" onClick={restartLesson}>
                Restart lesson
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
