import type { Lesson } from "@hsk-journey/shared";
import { isCalibrationScene } from "./calibrationGate";
import type { Cursor } from "./progress";

export interface LessonProgress {
  /** 1-based position of the current step (equals total when the lesson is complete). */
  current: number;
  total: number;
}

/**
 * Lesson progress for the top progress bar. Calibration scenes are left out
 * once calibration is resolved, because the learner never sees them again.
 */
export function lessonProgress(
  lesson: Lesson,
  cursor: Cursor,
  calibrationResolved: boolean,
): LessonProgress {
  const scenes = lesson.scenes.filter(
    (scene) => !(calibrationResolved && isCalibrationScene(scene)),
  );
  let total = 0;
  let before = 0;
  let current = 0;
  let found = false;
  for (const scene of scenes) {
    if (scene.id === cursor.sceneId) {
      const stepIndex = Math.min(Math.max(0, cursor.stepIndex), scene.steps.length);
      current = before + Math.min(stepIndex + 1, scene.steps.length);
      found = true;
    }
    before += scene.steps.length;
    total += scene.steps.length;
  }
  if (!found) current = 0;
  return { current: Math.max(0, Math.min(current, total)), total: Math.max(1, total) };
}
