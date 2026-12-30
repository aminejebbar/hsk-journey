import { appendEventSafe, makeReviewEvent } from "../storage/events";

// Stamped state is persisted per passport step so a reload (or a replay after
// "Restart lesson") never records the same new items twice.
const STORAGE_PREFIX = "hsk-journey:passport:v1:";

export function passportStorageKey(stepKey: string): string {
  return `${STORAGE_PREFIX}${stepKey}`;
}

function storage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

export function loadPassportStamped(stepKey: string): boolean {
  if (!stepKey) return false;
  try {
    return storage()?.getItem(passportStorageKey(stepKey)) === "stamped";
  } catch {
    return false;
  }
}

export function savePassportStamped(stepKey: string): void {
  if (!stepKey) return;
  try {
    storage()?.setItem(passportStorageKey(stepKey), "stamped");
  } catch {
    // Storage can be unavailable (private mode, quota); the stamp still shows.
  }
}

export function clearPassportStamped(stepKey: string): void {
  if (!stepKey) return;
  try {
    storage()?.removeItem(passportStorageKey(stepKey));
  } catch {
    // Ignore: nothing to clear.
  }
}

/**
 * Send the stamped items to spaced repetition: one review event per item, skill
 * `listen`, rating `good` (first exposure). Events are appended best effort;
 * a storage failure never blocks the learner. Returns the events for tests.
 */
export function stampPassportItems(
  itemIds: readonly string[],
  append: (event: ReturnType<typeof makeReviewEvent>) => void = appendEventSafe,
  now: Date = new Date(),
): ReturnType<typeof makeReviewEvent>[] {
  const events = itemIds.map((itemId) => makeReviewEvent(itemId, "listen", "good", now));
  for (const event of events) append(event);
  return events;
}
