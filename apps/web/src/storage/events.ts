import {
  ProgressEventSchema,
  ReviewEventSchema,
  type Event,
  type ProgressEvent,
  type Rating,
  type ReviewEvent,
  type Skill,
} from "@hsk-journey/shared";
import { EVENTS_STORE, getAllRecords, putRecord } from "./idb";

/**
 * Silent rating for a speaking step (TECH_SPEC section 6):
 * missed = again, passed on the second try = hard, passed on the first try = good.
 * "not heard" and "No mic" create no event and are handled by the caller.
 */
export function ratingForSpeakTry(passed: boolean, triesUsedBefore: number): Rating {
  if (!passed) return "again";
  return triesUsedBefore === 0 ? "good" : "hard";
}

export function makeReviewEvent(
  itemId: string,
  skill: Skill,
  rating: Rating,
  now: Date = new Date(),
): ReviewEvent {
  return ReviewEventSchema.parse({
    id: crypto.randomUUID(),
    kind: "review",
    item_id: itemId,
    skill,
    rating,
    occurred_at: now.toISOString(),
  });
}

export function makeProgressEvent(
  lessonId: string,
  sceneId: string,
  now: Date = new Date(),
): ProgressEvent {
  return ProgressEventSchema.parse({
    id: crypto.randomUUID(),
    kind: "progress",
    lesson_id: lessonId,
    scene_id: sceneId,
    occurred_at: now.toISOString(),
  });
}

/** Append an event to the local log. Best effort: a storage failure never blocks the story. */
export function appendEvent(event: Event): Promise<void> {
  return putRecord(EVENTS_STORE, event);
}

export function appendEventSafe(event: Event): void {
  void appendEvent(event).catch(() => {
    // The event log is best effort on this device; the player is never blocked by storage.
  });
}

/** Read the whole local event log, oldest first. */
export async function readEventLog(): Promise<Event[]> {
  const events = await getAllRecords<Event>(EVENTS_STORE);
  return events.sort((a, b) => a.occurred_at.localeCompare(b.occurred_at));
}
