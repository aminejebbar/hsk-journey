import type { Lesson, Scene } from "@hsk-journey/shared";
import type { Cursor } from "./progress";

/** A scene that contains a `calibrate` step (scene 1.2 in the current content). */
export function isCalibrationScene(scene: Scene): boolean {
  return scene.steps.some((step) => step.type === "calibrate");
}

function nextSceneOf(lesson: Lesson, scene: Scene): Scene | undefined {
  if (scene.next) {
    const byId = lesson.scenes.find((candidate) => candidate.id === scene.next);
    if (byId) return byId;
  }
  const index = lesson.scenes.indexOf(scene);
  return index >= 0 ? lesson.scenes[index + 1] : undefined;
}

function firstCalibrationScene(lesson: Lesson): Scene | undefined {
  return lesson.scenes.find(isCalibrationScene);
}

/**
 * Calibration gate for the scene engine. Scene 1.2 stays in the content; the
 * engine decides whether to show it:
 * - unresolved (first start): the player may start on scenes before the
 *   calibration scene (scene 1.1 arrival) and reaches calibration naturally;
 *   a cursor on the calibration scene stays, and an old cursor that points
 *   past calibration is pulled back to it;
 * - resolved (completed or skipped): calibration scenes are skipped, so scene
 *   1.2 is never shown again, including after "Restart lesson".
 */
export function applyCalibrationGate(
  lesson: Lesson,
  cursor: Cursor,
  calibrationResolved: boolean,
): Cursor {
  const current = lesson.scenes.find((scene) => scene.id === cursor.sceneId);

  if (!calibrationResolved) {
    if (current && isCalibrationScene(current)) return cursor;
    const calibration = firstCalibrationScene(lesson);
    if (!calibration) return cursor;
    const calibrationIndex = lesson.scenes.indexOf(calibration);
    const currentIndex = current ? lesson.scenes.indexOf(current) : -1;
    // Scenes before calibration (scene 1.1) play first; the lesson reaches 1.2 in order.
    if (currentIndex >= 0 && currentIndex < calibrationIndex) return cursor;
    return { lessonId: cursor.lessonId, sceneId: calibration.id, stepIndex: 0 };
  }

  let scene = current;
  let stepIndex = cursor.stepIndex;
  const seen = new Set<string>();
  while (scene && isCalibrationScene(scene) && !seen.has(scene.id)) {
    seen.add(scene.id);
    const next = nextSceneOf(lesson, scene);
    if (!next) return cursor; // calibration scene with nothing after it: stay
    scene = next;
    stepIndex = 0;
  }
  if (!scene || scene.id === cursor.sceneId) return cursor;
  return { lessonId: cursor.lessonId, sceneId: scene.id, stepIndex };
}
