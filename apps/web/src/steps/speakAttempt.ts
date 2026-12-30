import type { SpeakAttempt } from "./speakFlow";

const STORAGE_KEY = "hsk-journey:speak-attempt:v1";

function storage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/**
 * Attempt of the current speaking step, saved at verdict time. Restored after a
 * reload so the step keeps its tries and verdict (no new try, no duplicate
 * review event). Cleared when the step completes or the lesson restarts.
 */
export function loadSpeakAttempt(stepKey: string): SpeakAttempt | null {
  const raw = storage()?.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SpeakAttempt>;
    if (parsed.stepKey !== stepKey) return null;
    if (parsed.phase !== "passed" && parsed.phase !== "adjust" && parsed.phase !== "exhausted") {
      return null;
    }
    if (
      typeof parsed.triesUsed !== "number" ||
      !Number.isInteger(parsed.triesUsed) ||
      parsed.triesUsed < 0
    ) {
      return null;
    }
    if (typeof parsed.message !== "string") return null;
    return {
      stepKey,
      phase: parsed.phase,
      triesUsed: parsed.triesUsed,
      message: parsed.message,
    };
  } catch {
    return null;
  }
}

export function saveSpeakAttempt(attempt: SpeakAttempt): void {
  try {
    storage()?.setItem(STORAGE_KEY, JSON.stringify(attempt));
  } catch {
    // Best effort only: a storage failure never blocks the story.
  }
}

export function clearSpeakAttempt(): void {
  try {
    storage()?.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear.
  }
}
