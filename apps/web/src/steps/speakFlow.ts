import type { Rating } from "@hsk-journey/shared";
import { ratingForSpeakTry } from "../storage/events";
import type { StepSignal } from "./types";

export type SpeakPhase =
  "idle" | "recording" | "checking" | "passed" | "adjust" | "exhausted" | "mic_error";

export type SpeakVerdict = "pass" | "adjust" | "not_heard";

export interface SpeakDecision {
  /** Phase to show once the verdict is known. */
  phase: "passed" | "adjust" | "exhausted";
  /** Tries consumed after this verdict ("not heard" never consumes a try). */
  triesUsed: number;
  /**
   * Rating to record right now, when the verdict is given; null when no review
   * event must be recorded ("not heard", or a miss that still leaves a try).
   */
  rating: Rating | null;
  /** Scene signal emitted at verdict time (backdrop reaction), or null for none. */
  signal: StepSignal | null;
}

/**
 * Pure decision after one speaking try. A review event is recorded at verdict
 * time (not when the player clicks Continue) so a reload cannot lose it.
 * A pass or an exhausted step opens the gate; a miss with tries left only
 * triggers the small "not yet" reaction; "not heard" does nothing.
 */
export function decideSpeakOutcome(
  verdict: SpeakVerdict,
  triesUsedBefore: number,
  maxTries: number,
): SpeakDecision {
  if (verdict === "not_heard") {
    return { phase: "adjust", triesUsed: triesUsedBefore, rating: null, signal: null };
  }
  if (verdict === "pass") {
    return {
      phase: "passed",
      triesUsed: triesUsedBefore,
      rating: ratingForSpeakTry(true, triesUsedBefore),
      signal: "pass",
    };
  }
  const triesUsed = triesUsedBefore + 1;
  if (triesUsed >= maxTries) {
    return { phase: "exhausted", triesUsed, rating: "again", signal: "open_anyway" };
  }
  return { phase: "adjust", triesUsed, rating: null, signal: "miss" };
}

/** "No mic" is only offered while the step is unresolved; once passed or out of tries, Continue is the only action. */
export function shouldShowNoMic(phase: SpeakPhase): boolean {
  return phase !== "passed" && phase !== "exhausted";
}
