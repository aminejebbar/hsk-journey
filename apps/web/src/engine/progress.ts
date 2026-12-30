import type { Lesson } from "@hsk-journey/shared";

export interface Cursor {
  lessonId: string;
  sceneId: string;
  /** Index of the current step inside the scene; equals the step count when the scene is finished. */
  stepIndex: number;
  /** Scene effect applied when the scene finished (e.g. `open_gate`), so a reload keeps the open state. */
  effect?: string | null;
}

// v2: scene 1.2 (calibration) was added before 1.3, so cursors saved under v1
// (which always pointed at 1.3) are ignored and the player starts at scene 1.2.
const STORAGE_KEY = "hsk-journey:progress:v2";

function storage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

export function firstCursor(lesson: Lesson): Cursor {
  const firstScene = lesson.scenes[0];
  if (!firstScene) throw new Error(`Lesson ${lesson.lesson_id} has no scenes`);
  return { lessonId: lesson.lesson_id, sceneId: firstScene.id, stepIndex: 0 };
}

/** Resume where the player stopped, if the stored cursor still matches this lesson. */
export function loadCursor(lesson: Lesson): Cursor {
  const fallback = firstCursor(lesson);
  const raw = storage()?.getItem(STORAGE_KEY);
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Partial<Cursor>;
    if (parsed.lessonId !== lesson.lesson_id || typeof parsed.sceneId !== "string") return fallback;
    const scene = lesson.scenes.find((candidate) => candidate.id === parsed.sceneId);
    if (!scene) return fallback;
    const rawIndex = typeof parsed.stepIndex === "number" ? Math.trunc(parsed.stepIndex) : 0;
    const stepIndex = Math.min(Math.max(0, rawIndex), scene.steps.length);
    const cursor: Cursor = { lessonId: lesson.lesson_id, sceneId: scene.id, stepIndex };
    if (typeof parsed.effect === "string") cursor.effect = parsed.effect;
    return cursor;
  } catch {
    return fallback;
  }
}

export function saveCursor(cursor: Cursor): void {
  try {
    storage()?.setItem(STORAGE_KEY, JSON.stringify(cursor));
  } catch {
    // Storage can be unavailable (private mode, quota); resume is best-effort only.
  }
}

export function clearCursor(): void {
  try {
    storage()?.removeItem(STORAGE_KEY);
  } catch {
    // Ignore: nothing to clear.
  }
}
