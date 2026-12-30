import { describe, expect, it } from "vitest";
import { decideSpeakOutcome, shouldShowNoMic, type SpeakPhase } from "./speakFlow";

describe("decideSpeakOutcome", () => {
  it("passes on the first try: good rating, pass signal", () => {
    expect(decideSpeakOutcome("pass", 0, 2)).toEqual({
      phase: "passed",
      triesUsed: 0,
      rating: "good",
      signal: "pass",
    });
  });

  it("passes on the second try: hard rating, pass signal", () => {
    expect(decideSpeakOutcome("pass", 1, 2)).toEqual({
      phase: "passed",
      triesUsed: 1,
      rating: "hard",
      signal: "pass",
    });
  });

  it("uses a try on a miss: nothing recorded yet, only the small miss signal", () => {
    expect(decideSpeakOutcome("adjust", 0, 2)).toEqual({
      phase: "adjust",
      triesUsed: 1,
      rating: null,
      signal: "miss",
    });
  });

  it("records again and opens the gate anyway as soon as the last try is missed", () => {
    expect(decideSpeakOutcome("adjust", 1, 2)).toEqual({
      phase: "exhausted",
      triesUsed: 2,
      rating: "again",
      signal: "open_anyway",
    });
  });

  it("never consumes a try, records nothing and sends no signal when nothing was heard", () => {
    expect(decideSpeakOutcome("not_heard", 0, 2)).toEqual({
      phase: "adjust",
      triesUsed: 0,
      rating: null,
      signal: null,
    });
    expect(decideSpeakOutcome("not_heard", 1, 2)).toEqual({
      phase: "adjust",
      triesUsed: 1,
      rating: null,
      signal: null,
    });
  });
});

describe("shouldShowNoMic", () => {
  it("hides No mic once the step is passed or out of tries", () => {
    const phases: SpeakPhase[] = [
      "idle",
      "recording",
      "checking",
      "adjust",
      "mic_error",
      "passed",
      "exhausted",
    ];
    const shown = phases.filter(shouldShowNoMic);
    expect(shown).toEqual(["idle", "recording", "checking", "adjust", "mic_error"]);
  });
});
