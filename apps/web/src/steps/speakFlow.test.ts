import { describe, expect, it } from "vitest";
import { decideSpeakOutcome, shouldShowNoMic, type SpeakPhase } from "./speakFlow";

describe("decideSpeakOutcome", () => {
  it("passes on the first try with a good rating, recorded immediately", () => {
    expect(decideSpeakOutcome("pass", 0, 2)).toEqual({
      phase: "passed",
      triesUsed: 0,
      rating: "good",
    });
  });

  it("passes on the second try with a hard rating", () => {
    expect(decideSpeakOutcome("pass", 1, 2)).toEqual({
      phase: "passed",
      triesUsed: 1,
      rating: "hard",
    });
  });

  it("uses a try on a miss and records nothing while tries remain", () => {
    expect(decideSpeakOutcome("adjust", 0, 2)).toEqual({
      phase: "adjust",
      triesUsed: 1,
      rating: null,
    });
  });

  it("records again as soon as the last try is missed", () => {
    expect(decideSpeakOutcome("adjust", 1, 2)).toEqual({
      phase: "exhausted",
      triesUsed: 2,
      rating: "again",
    });
  });

  it("never consumes a try and records nothing when nothing was heard", () => {
    expect(decideSpeakOutcome("not_heard", 0, 2)).toEqual({
      phase: "adjust",
      triesUsed: 0,
      rating: null,
    });
    expect(decideSpeakOutcome("not_heard", 1, 2)).toEqual({
      phase: "adjust",
      triesUsed: 1,
      rating: null,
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
