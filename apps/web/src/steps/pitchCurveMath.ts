// Pure geometry for the pitch curve: maps voiced samples (time in ms,
// pitch in semitones) to SVG coordinates in a fixed viewBox.
import type { PitchRange, VoicedSample } from "@hsk-journey/voice";

export const CURVE_WIDTH = 300;
export const CURVE_HEIGHT = 120;
export const CURVE_PADDING = 12;
/** Smallest vertical span of the plot, in semitones, so a flat line stays readable. */
export const CURVE_MIN_SPAN = 4;

export interface CurveScale {
  minSemitone: number;
  maxSemitone: number;
  durationMs: number;
}

/** Vertical domain that fits the samples (and any extra levels) with a margin. */
export function curveScale(
  values: readonly number[],
  durationMs: number,
  minSpan: number = CURVE_MIN_SPAN,
): CurveScale {
  if (values.length === 0) {
    return { minSemitone: -minSpan / 2, maxSemitone: minSpan / 2, durationMs };
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, minSpan);
  const mid = (min + max) / 2;
  return {
    minSemitone: mid - span * 0.6,
    maxSemitone: mid + span * 0.6,
    durationMs,
  };
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** Y coordinate of a semitone value; higher pitch is higher on screen (smaller y). */
export function semitoneToY(
  semitone: number,
  scale: CurveScale,
  height: number = CURVE_HEIGHT,
  padding: number = CURVE_PADDING,
): number {
  const span = scale.maxSemitone - scale.minSemitone;
  const ratio = span === 0 ? 0.5 : clamp01((semitone - scale.minSemitone) / span);
  return padding + (1 - ratio) * (height - 2 * padding);
}

/** X coordinate of a time in milliseconds. */
export function timeToX(
  timeMs: number,
  scale: CurveScale,
  width: number = CURVE_WIDTH,
  padding: number = CURVE_PADDING,
): number {
  const ratio = scale.durationMs > 0 ? clamp01(timeMs / scale.durationMs) : 0;
  return padding + ratio * (width - 2 * padding);
}

/** SVG path through the voiced samples, in time order. Empty string when there are none. */
export function curvePath(
  samples: readonly VoicedSample[],
  scale: CurveScale,
  width: number = CURVE_WIDTH,
  height: number = CURVE_HEIGHT,
  padding: number = CURVE_PADDING,
): string {
  return samples
    .map((sample, index) => {
      const x = timeToX(sample.timeMs, scale, width, padding).toFixed(1);
      const y = semitoneToY(sample.semitone, scale, height, padding).toFixed(1);
      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");
}

/**
 * Target level for tone 1, in semitones: the upper part of the calibrated
 * range when one is known, otherwise the level where the learner started
 * (first third of the contour), so the overlay shows "hold the note".
 */
export function tone1TargetLevel(
  range: PitchRange | null,
  samples: readonly VoicedSample[],
): number | null {
  if (
    range &&
    Number.isFinite(range.low) &&
    Number.isFinite(range.high) &&
    range.high > range.low
  ) {
    return range.low + 0.7 * (range.high - range.low);
  }
  if (samples.length === 0) return null;
  const third = Math.max(1, Math.floor(samples.length / 3));
  let sum = 0;
  for (let index = 0; index < third; index += 1) sum += samples[index]!.semitone;
  return sum / third;
}
