import { shuffle, type RandomSource } from "./listenChooseLogic";

/**
 * Order of the review exercises: up to `max` of the pool, shuffled so the
 * format changes from the lesson. Without an SRS queue on this branch there
 * are no "missed items" to put first yet; a queue can later be passed as a
 * preferred index list without touching the component.
 */
export function reviewOrder(
  poolSize: number,
  max: number,
  random: RandomSource = Math.random,
): number[] {
  const indices = Array.from({ length: Math.max(0, poolSize) }, (_, index) => index);
  const limit = Math.max(0, Math.min(indices.length, max));
  return shuffle(indices, random).slice(0, limit);
}
