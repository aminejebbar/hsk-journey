import type { PitchRange } from "@hsk-journey/voice";

const STORAGE_KEY = "hsk-journey:voice:v1";

function storage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/** Calibrated comfortable pitch range saved by the calibrate step, if any. */
export function loadPitchRange(): PitchRange | null {
  const raw = storage()?.getItem(STORAGE_KEY);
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
    storage()?.setItem(STORAGE_KEY, JSON.stringify(range));
  } catch {
    // Best effort only; the classifier falls back to contour-only checks without a range.
  }
}

export function clearPitchRange(): void {
  try {
    storage()?.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear.
  }
}
