import { describe, expect, it } from "vitest";
import {
  attemptForVerdict,
  decideSpeakOutcome,
  shouldShowNoMic,
  speakFeedbackMessage,
  type SpeakPhase,
} from "./speakFlow";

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

describe("attemptForVerdict", () => {
  const stepKey = "hsk1-l01:1.3:2";

  it("persists a passed attempt so a reload keeps the verdict and records nothing new", () => {
    const decision = decideSpeakOutcome("pass", 0, 2);
    expect(attemptForVerdict(stepKey, "pass", decision, "High and flat: that is tone 1.")).toEqual({
      stepKey,
      phase: "passed",
      triesUsed: 0,
      message: "High and flat: that is tone 1.",
    });
  });

  it("persists the consumed try after a miss so a reload cannot refund it", () => {
    const decision = decideSpeakOutcome("adjust", 0, 2);
    expect(attemptForVerdict(stepKey, "adjust", decision, "Hold the note.")).toEqual({
      stepKey,
      phase: "adjust",
      triesUsed: 1,
      message: "Hold the note.",
    });
  });

  it("persists an exhausted attempt after the last miss", () => {
    const decision = decideSpeakOutcome("adjust", 1, 2);
    expect(
      attemptForVerdict(stepKey, "adjust", decision, "No worries, the story continues."),
    ).toEqual({
      stepKey,
      phase: "exhausted",
      triesUsed: 2,
      message: "No worries, the story continues.",
    });
  });

  it("persists nothing when nothing was heard: no try consumed, no review event", () => {
    const decision = decideSpeakOutcome("not_heard", 0, 2);
    expect(attemptForVerdict(stepKey, "not_heard", decision, "I did not hear you.")).toBeNull();
  });
});

describe("speakFeedbackMessage", () => {
  it("uses the tone-1 message for an assessed pass and a neutral one otherwise", () => {
    const decision = decideSpeakOutcome("pass", 0, 2);
    expect(speakFeedbackMessage("pass", decision, "hint", true)).toBe(
      "High and flat: that is tone 1.",
    );
    expect(speakFeedbackMessage("pass", decision, "hint", false)).toBe(
      "Heard you. The story goes on.",
    );
  });

  it("returns the content hint on a miss with tries left", () => {
    const decision = decideSpeakOutcome("adjust", 0, 2);
    expect(speakFeedbackMessage("adjust", decision, "Hold the note.", true)).toBe("Hold the note.");
  });

  it("says the story continues once the tries are used up", () => {
    const decision = decideSpeakOutcome("adjust", 1, 2);
    expect(speakFeedbackMessage("adjust", decision, "Hold the note.", true)).toBe(
      "No worries, the story continues.",
    );
  });

  it("reassures when nothing was heard", () => {
    const decision = decideSpeakOutcome("not_heard", 0, 2);
    expect(speakFeedbackMessage("not_heard", decision, "Hold the note.", true)).toBe(
      "I did not hear you. That is not a mistake: try again, or use No mic.",
    );
  });
});
