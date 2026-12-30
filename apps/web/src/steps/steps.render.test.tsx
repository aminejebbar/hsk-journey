import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { completeCalibration, skipCalibration } from "../audio/calibration";
import { lesson } from "../content/lessons";
import { saveCursor } from "../engine/progress";
import { SceneEngine } from "../engine/SceneEngine";
import { resetPersistence } from "../storage/persist";
import { CalibrateStep, CalibrateStepActions } from "./CalibrateStep";
import { PitchCurve } from "./PitchCurve";
import { SayStep } from "./SayStep";
import { SpeakStep } from "./SpeakStep";
import { TraceStep } from "./TraceStep";
import { saveSpeakAttempt } from "./speakAttempt";

const noop = () => {};
/** React inserts `<!-- -->` between adjacent text nodes; strip it for readable assertions. */
const text = (html: string) => html.replace(/<!-- -->/g, "");

beforeEach(() => {
  resetPersistence();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("scene engine calibration and gate states", () => {
  it("first start: opens on scene 1.2 (calibration) with the script line, Reset calibration (dev) and Restart lesson", () => {
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.2");
    expect(html).toContain("Tuántuan");
    expect(html).toContain("Say aaa normally, then a bit higher, then a bit lower.");
    expect(html).toContain("Continue");
    expect(html).toContain("Restart lesson");
    expect(html).toContain("Reset calibration");
  });

  it("completed calibration: opens straight on scene 1.3 with the gate arriving, never 1.2", () => {
    completeCalibration({ low: 4, high: 12 });
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.3");
    expect(html).toContain("High and flat, like that beep.");
    expect(html).toContain('data-phase="arriving"');
    expect(html).toContain('data-open="false"');
    expect(html).not.toContain("Scene 1.2");
  });

  it("skipped calibration: also opens straight on scene 1.3, never 1.2", () => {
    skipCalibration();
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.3");
    expect(html).not.toContain("Scene 1.2");
  });

  it("a stale scene 1.2 cursor is skipped once calibration is resolved", () => {
    skipCalibration();
    saveCursor({ lessonId: "hsk1-l01", sceneId: "1.2", stepIndex: 1 });
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.3");
    expect(html).not.toContain("Scene 1.2");
  });

  it("an unresolved calibration pulls an old scene 1.3 cursor back to scene 1.2 (first start)", () => {
    saveCursor({ lessonId: "hsk1-l01", sceneId: "1.3", stepIndex: 1 });
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.2");
    expect(html).not.toContain("Scene 1.3");
  });

  it("reload mid-scene: scene 1.3 resumes on the saved step with the barrier closed and the car arriving", () => {
    skipCalibration();
    saveCursor({ lessonId: "hsk1-l01", sceneId: "1.3", stepIndex: 1 });
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.3");
    expect(html).toContain("trace-pad");
    expect(html).toContain('data-phase="arriving"');
    expect(html).toContain('data-open="false"');
  });

  it("reload after the scene finished: gate is open, car gone and the complete card is shown", () => {
    skipCalibration();
    saveCursor({ lessonId: "hsk1-l01", sceneId: "1.3", stepIndex: 3, effect: "open_gate" });
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.3 complete");
    expect(html).toContain("The security gate opens. Next stop: tone 2.");
    expect(html).toContain('data-phase="departed"');
    expect(html).toContain('data-open="true"');
  });

  it("hides the dev-only Reset calibration button outside dev builds", () => {
    vi.stubEnv("DEV", false);
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).not.toContain("Reset calibration");
    expect(html).toContain("Restart lesson");
  });
});

describe("step components render", () => {
  it("renders the say step with its continue label", () => {
    const html = text(
      renderToString(
        <SayStep
          step={{ type: "say", speaker: "tuantuan", text: "Hello.", continue_label: "Go on" }}
          lesson={lesson}
          onDone={noop}
        />,
      ),
    );
    expect(html).toContain("Hello.");
    expect(html).toContain("Go on");
  });

  it("renders the trace step with the three tone-marked audio buttons and a trace pad", () => {
    const html = text(
      renderToString(
        <TraceStep
          step={{
            type: "trace",
            shape: "flat",
            audio: ["a1", "o1", "e1"],
            tip: "e is said far back in the mouth, lips unrounded.",
          }}
          lesson={lesson}
          onDone={noop}
        />,
      ),
    );
    expect(html).toContain("ā");
    expect(html).toContain("ō");
    expect(html).toContain("ē");
    expect(html).toContain("trace-pad");
    expect(html).toContain("e is said far back in the mouth");
    expect(html).toContain("Continue");
  });

  it("renders the speak step with pinyin, two tries, Say it and No mic", () => {
    const html = text(
      renderToString(
        <SpeakStep
          step={{
            type: "speak",
            item: "a1",
            mode: "tone",
            max_tries: 2,
            hint: "Hold the note. Don’t let it drop.",
            on_pass: "open_gate",
          }}
          lesson={lesson}
          onDone={noop}
        />,
      ),
    );
    expect(html).toContain("ā");
    expect(html).toContain("pinyin-tone-1");
    expect(html).toContain("Tries left: 2 of 2");
    expect(html).toContain("Say it");
    expect(html).toContain("No mic");
    expect(html).toContain("Hold the note.");
  });

  it("renders the calibrate step with all three prompts, the privacy sentence, a take counter and Skip", () => {
    const html = text(
      renderToString(
        <CalibrateStep
          step={{
            type: "calibrate",
            prompts: ["Say aaa normally", "then a bit higher", "then a bit lower"],
          }}
          lesson={lesson}
          onDone={noop}
        />,
      ),
    );
    expect(html).toContain("Say aaa normally");
    expect(html).toContain("then a bit higher");
    expect(html).toContain("then a bit lower");
    expect(html).toContain("Your voice is analysed on your device and never sent.");
    expect(html).toContain("Take 1 of 3");
    expect(html).toContain("Start calibration");
    expect(html).toContain("Skip");
  });

  it("renders the calibrate step with the scene 1.2 prompts from the lesson JSON", () => {
    const scene = lesson.scenes.find((candidate) => candidate.id === "1.2");
    const calibrate = scene?.steps.find((candidate) => candidate.type === "calibrate");
    expect(calibrate).toBeDefined();
    const html = text(
      renderToString(<CalibrateStep step={calibrate!} lesson={lesson} onDone={noop} />),
    );
    expect(html).toContain("Say aaa normally");
    expect(html).toContain("then a bit higher");
    expect(html).toContain("then a bit lower");
    expect(html).toContain("Take 1 of 3");
  });
});

describe("speak attempt survives a reload (PR #53 review bug A)", () => {
  const stepKey = "hsk1-l01:1.3:2";
  const speakStep = {
    type: "speak" as const,
    item: "a1",
    mode: "tone" as const,
    max_tries: 2,
    hint: "Hold the note. Don’t let it drop.",
    on_pass: "open_gate",
  };

  it("reload after a passed verdict: restores the verdict and offers only Continue, no new try, no No mic", () => {
    saveSpeakAttempt({
      stepKey,
      phase: "passed",
      triesUsed: 0,
      message: "High and flat: that is tone 1.",
    });
    const html = text(
      renderToString(
        <SpeakStep step={speakStep} lesson={lesson} stepKey={stepKey} onDone={noop} />,
      ),
    );
    expect(html).toContain("High and flat: that is tone 1.");
    expect(html).toContain("Continue");
    expect(html).not.toContain(">Say it<");
    expect(html).not.toContain("No mic");
  });

  it("reload after the first miss: the consumed try stays consumed and Try again is offered", () => {
    saveSpeakAttempt({
      stepKey,
      phase: "adjust",
      triesUsed: 1,
      message: "Hold the note. Don’t let it drop.",
    });
    const html = text(
      renderToString(
        <SpeakStep step={speakStep} lesson={lesson} stepKey={stepKey} onDone={noop} />,
      ),
    );
    expect(html).toContain("Tries left: 1 of 2");
    expect(html).toContain("Try again");
    expect(html).toContain("No mic");
    expect(html).not.toContain(">Say it<");
  });

  it("reload after the last miss: zero tries left and only Continue", () => {
    saveSpeakAttempt({
      stepKey,
      phase: "exhausted",
      triesUsed: 2,
      message: "No worries, the story continues.",
    });
    const html = text(
      renderToString(
        <SpeakStep step={speakStep} lesson={lesson} stepKey={stepKey} onDone={noop} />,
      ),
    );
    expect(html).toContain("No worries, the story continues.");
    expect(html).toContain("Tries left: 0 of 2");
    expect(html).toContain("Continue");
    expect(html).not.toContain(">Say it<");
    expect(html).not.toContain("No mic");
  });

  it("ignores an attempt saved for another step", () => {
    saveSpeakAttempt({
      stepKey: "hsk1-l01:1.3:0",
      phase: "passed",
      triesUsed: 0,
      message: "High and flat: that is tone 1.",
    });
    const html = text(
      renderToString(
        <SpeakStep step={speakStep} lesson={lesson} stepKey={stepKey} onDone={noop} />,
      ),
    );
    expect(html).toContain("Tries left: 2 of 2");
    expect(html).toContain(">Say it<");
  });

  it("scene engine reload between the speak verdict and Continue shows the verdict, not a fresh attempt", () => {
    skipCalibration();
    saveCursor({ lessonId: "hsk1-l01", sceneId: "1.3", stepIndex: 2 });
    saveSpeakAttempt({
      stepKey,
      phase: "passed",
      triesUsed: 0,
      message: "High and flat: that is tone 1.",
    });
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.3");
    expect(html).toContain("High and flat: that is tone 1.");
    expect(html).toContain("Continue");
    expect(html).not.toContain(">Say it<");
    expect(html).not.toContain("No mic");
  });
});

describe("calibration actions (PR #53 review bug B)", () => {
  it("hides Skip once calibration has succeeded so the saved range cannot be wiped", () => {
    const html = text(
      renderToString(
        <CalibrateStepActions
          status="done"
          takeIndex={2}
          recording={false}
          onTake={noop}
          onSkip={noop}
          onContinue={noop}
        />,
      ),
    );
    expect(html).toContain("Continue");
    expect(html).not.toContain("Skip");
  });

  it("offers Start calibration and Skip while unresolved", () => {
    const html = text(
      renderToString(
        <CalibrateStepActions
          status="idle"
          takeIndex={0}
          recording={false}
          onTake={noop}
          onSkip={noop}
          onContinue={noop}
        />,
      ),
    );
    expect(html).toContain("Start calibration");
    expect(html).toContain("Skip");
    expect(html).not.toContain("Continue");
  });

  it("offers Try again and Skip after a failed take", () => {
    const html = text(
      renderToString(
        <CalibrateStepActions
          status="error"
          takeIndex={0}
          recording={false}
          onTake={noop}
          onSkip={noop}
          onContinue={noop}
        />,
      ),
    );
    expect(html).toContain("Try again");
    expect(html).toContain("Skip");
  });

  it("offers Record and Skip for the next take", () => {
    const html = text(
      renderToString(
        <CalibrateStepActions
          status="idle"
          takeIndex={1}
          recording={false}
          onTake={noop}
          onSkip={noop}
          onContinue={noop}
        />,
      ),
    );
    expect(html).toContain("Record");
    expect(html).toContain("Skip");
  });
});

describe("pitch curve", () => {
  it("draws the learner's curve as a solid line", () => {
    const html = text(
      renderToString(
        <PitchCurve
          samples={[
            { timeMs: 100, semitone: 13 },
            { timeMs: 500, semitone: 13.2 },
          ]}
          ariaLabel="Live pitch curve of your voice"
        />,
      ),
    );
    expect(html).toContain("pitch-curve-line");
    expect(html).toContain("Live pitch curve of your voice");
    expect(html).not.toContain("pitch-curve-target");
    expect(html).not.toContain("Target: tone 1, flat");
  });

  it("overlays the flat tone 1 target with a dashed line and a text legend", () => {
    const html = text(
      renderToString(
        <PitchCurve
          samples={[
            { timeMs: 100, semitone: 13 },
            { timeMs: 500, semitone: 16 },
          ]}
          targetLevel={13}
          ariaLabel="Your pitch curve overlaid with the flat tone 1 target"
        />,
      ),
    );
    expect(html).toContain("pitch-curve-line");
    expect(html).toContain("pitch-curve-target");
    expect(html).toContain("Your voice");
    expect(html).toContain("Target: tone 1, flat");
  });

  it("shows no curve on the calibration step before a take starts", () => {
    const html = text(
      renderToString(
        <CalibrateStep
          step={{ type: "calibrate", prompts: ["Say aaa normally"] }}
          lesson={lesson}
          onDone={noop}
        />,
      ),
    );
    expect(html).not.toContain("pitch-curve");
  });

  it("shows no overlay on the speak step before a try is missed", () => {
    const html = text(
      renderToString(
        <SpeakStep
          step={{
            type: "speak",
            item: "a1",
            mode: "tone",
            max_tries: 2,
            hint: "Hold the note. Don’t let it drop.",
            on_pass: "open_gate",
          }}
          lesson={lesson}
          onDone={noop}
        />,
      ),
    );
    expect(html).toContain("Say it");
    expect(html).not.toContain("pitch-curve");
  });
});
