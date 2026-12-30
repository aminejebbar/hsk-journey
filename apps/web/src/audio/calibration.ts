import type { PitchRange } from "@hsk-journey/voice";

const RANGE_KEY = "hsk-journey:voice:v1";
const STATE_KEY = "hsk-journey:calibration:v1";

/** Calibration is asked once, at first start: unresolved until completed or skipped. */
export type CalibrationState = "unresolved" | "completed" | "skipped";

function storage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/** Calibrated comfortable pitch range, if one is stored. */
export function loadPitchRange(): PitchRange | null {
  const raw = storage()?.getItem(RANGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<PitchRange>;
    if (typeof parsed.low !== "number" || typeof parsed.high !== "number") return null;
    if (!Number.isFinite(parsed.low) || !Number.isFinite(parsed.high)) return null;
    return { low: parsed.low, high: parsed.high };
  } catch {
    return null;
  }
}

export function savePitchRange(range: PitchRange): void {
  try {
    storage()?.setItem(RANGE_KEY, JSON.stringify(range));
  } catch {
    // Best effort only; the classifier falls back to contour-only checks without a range.
  }
}

export function clearPitchRange(): void {
  try {
    storage()?.removeItem(RANGE_KEY);
  } catch {
    // Nothing to clear.
  }
}

export function loadCalibrationState(): CalibrationState {
  const raw = storage()?.getItem(STATE_KEY);
  return raw === "completed" || raw === "skipped" ? raw : "unresolved";
}

/** True once calibration was completed or skipped: scene 1.2 is never shown again. */
export function isCalibrationResolved(): boolean {
  return loadCalibrationState() !== "unresolved";
}

/** Finish calibration: store the range and remember it is done. */
export function completeCalibration(range: PitchRange): void {
  savePitchRange(range);
  try {
    storage()?.setItem(STATE_KEY, "completed");
  } catch {
    // Best effort; the range is still saved.
  }
}

/** Skip calibration: contour-only checks, no range, and never ask again. */
export function skipCalibration(): void {
  clearPitchRange();
  try {
    storage()?.setItem(STATE_KEY, "skipped");
  } catch {
    // Best effort.
  }
}

/**
 * Forget the saved range and the resolved state, so calibration is asked again.
 * Used by the dev-only "Reset calibration" button now, and reusable by a
 * future "Recalibrate" setting (settings screen comes later).
 */
export function resetCalibration(): void {
  clearPitchRange();
  try {
    storage()?.removeItem(STATE_KEY);
  } catch {
    // Best effort.
  }
}
