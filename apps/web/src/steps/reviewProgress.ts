import { getItem, removeItem, setItem } from "../storage/persist";

/** Progress of one review step: the shuffled order and the current exercise. */
export interface ReviewProgress {
  order: number[];
  position: number;
}

const STORAGE_PREFIX = "hsk-journey:review-progress:v1:";

export function reviewProgressKey(stepKey: string): string {
  return `${STORAGE_PREFIX}${stepKey}`;
}

export function loadReviewProgress(stepKey: string, poolSize: number): ReviewProgress | null {
  if (!stepKey || poolSize <= 0) return null;
  try {
    const raw = getItem(reviewProgressKey(stepKey));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ReviewProgress>;
    if (!Array.isArray(parsed.order) || parsed.order.length === 0) return null;
    const order = parsed.order;
    if (!order.every((index) => Number.isInteger(index) && index >= 0 && index < poolSize)) {
      return null;
    }
    if (new Set(order).size !== order.length) return null;
    const rawPosition = typeof parsed.position === "number" ? Math.trunc(parsed.position) : 0;
    const position = Math.min(Math.max(0, rawPosition), order.length - 1);
    return { order, position };
  } catch {
    return null;
  }
}

export function saveReviewProgress(stepKey: string, progress: ReviewProgress): void {
  if (!stepKey) return;
  try {
    setItem(reviewProgressKey(stepKey), JSON.stringify(progress));
  } catch {
    // Storage can be unavailable; the review still works without resume.
  }
}

export function clearReviewProgress(stepKey: string): void {
  if (!stepKey) return;
  try {
    removeItem(reviewProgressKey(stepKey));
  } catch {
    // Ignore: nothing to clear.
  }
}
