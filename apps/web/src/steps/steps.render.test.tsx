import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { completeCalibration, skipCalibration } from "../audio/calibration";
import { lesson } from "../content/lessons";
import { saveCursor } from "../engine/progress";
import { SceneEngine } from "../engine/SceneEngine";
import { resetPersistence } from "../storage/persist";
import { CalibrateStep, CalibrateStepActions } from "./CalibrateStep";
import { ListenChooseStep } from "./ListenChooseStep";
import { PassportStep } from "./PassportStep";
import { RecapStep } from "./RecapStep";
import { ReviewStep } from "./ReviewStep";
import { PitchCurve } from "./PitchCurve";
import { SayStep } from "./SayStep";
import { SpeakStep } from "./SpeakStep";
import { TraceStep } from "./TraceStep";
import { saveSpeakAttempt } from "./speakAttempt";
import { LessonSchema } from "@hsk-journey/shared";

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
  it("first start: opens on scene 1.1 (arrival) with the greeting, Reset calibration (dev) and Restart lesson", () => {
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.1");
    expect(html).toContain("Tuántuan");
    expect(html).toContain("你好! Nǐ hǎo! That means hello.");
    expect(html).toContain("Continue");
    expect(html).toContain("Restart lesson");
    expect(html).toContain("Reset calibration");
    expect(html).not.toContain("Scene 1.2");
  });

  it("completed calibration: a cursor on scene 1.2 skips it and opens scene 1.3", () => {
    completeCalibration({ low: 4, high: 12 });
    saveCursor({ lessonId: "hsk1-l01", sceneId: "1.2", stepIndex: 0 });
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.3");
    expect(html).toContain("Block 1 recap");
    expect(html).toContain("You met Tuántuan and unlocked the sound.");
    expect(html).not.toContain("Scene 1.2");
  });

  it("skipped calibration: a cursor on scene 1.2 also moves on to scene 1.3", () => {
    skipCalibration();
    saveCursor({ lessonId: "hsk1-l01", sceneId: "1.2", stepIndex: 0 });
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.3");
    expect(html).not.toContain("Scene 1.2");
  });

  it("completed calibration: scene 1.4 opens on the gate with the barrier closed and the car arriving", () => {
    completeCalibration({ low: 4, high: 12 });
    saveCursor({ lessonId: "hsk1-l01", sceneId: "1.4", stepIndex: 0 });
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.4");
    expect(html).toContain("Tone 1 is high and flat.");
    expect(html).toContain('data-phase="arriving"');
    expect(html).toContain('data-open="false"');
  });

  it("an unresolved calibration pulls an old cursor past calibration back to scene 1.2", () => {
    saveCursor({ lessonId: "hsk1-l01", sceneId: "1.4", stepIndex: 0 });
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.2");
    expect(html).toContain("Every voice is different.");
    expect(html).not.toContain("Scene 1.4");
  });

  it("reload mid-scene: scene 1.4 resumes on the saved trace step with the barrier closed and the car arriving", () => {
    skipCalibration();
    saveCursor({ lessonId: "hsk1-l01", sceneId: "1.4", stepIndex: 4 });
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.4");
    expect(html).toContain("trace-pad");
    expect(html).toContain('data-phase="arriving"');
    expect(html).toContain('data-open="false"');
  });

  it("reload after the scene finished: gate is open, car gone and the complete card is shown", () => {
    skipCalibration();
    saveCursor({ lessonId: "hsk1-l01", sceneId: "1.4", stepIndex: 5, effect: "open_gate" });
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.4 complete");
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

  it("every step of the lesson renders its own component, with no fallback card", () => {
    for (const scene of lesson.scenes) {
      if (scene.id === "1.2") continue;
      skipCalibration();
      for (let index = 0; index < scene.steps.length; index++) {
        saveCursor({ lessonId: "hsk1-l01", sceneId: scene.id, stepIndex: index });
        const html = text(renderToString(<SceneEngine lesson={lesson} />));
        const label = `scene ${scene.id} step ${index + 1} (${scene.steps[index]?.type})`;
        expect(html, label).not.toContain("not part of this slice yet");
        expect(html, label).not.toContain("is missing from the lesson");
        expect(html, label).not.toContain("has no sound yet");
        expect(html, label).not.toContain("has no exercises yet");
        expect(html, label).toContain(`Scene ${scene.id}`);
      }
    }
  });

  it("scene 1.2 renders its say, calibrate and recap steps while calibration is unresolved", () => {
    const calibrationScene = lesson.scenes.find((scene) => scene.id === "1.2");
    expect(calibrationScene).toBeDefined();
    for (let index = 0; index < (calibrationScene?.steps.length ?? 0); index++) {
      saveCursor({ lessonId: "hsk1-l01", sceneId: "1.2", stepIndex: index });
      const html = text(renderToString(<SceneEngine lesson={lesson} />));
      expect(html).toContain("Scene 1.2");
      expect(html).not.toContain("not part of this slice yet");
    }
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

  it("shows Tuántuan the panda next to his speech in a say step", () => {
    const html = text(
      renderToString(
        <SayStep
          step={{ type: "say", speaker: "tuantuan", text: "Hello." }}
          lesson={lesson}
          onDone={noop}
        />,
      ),
    );
    expect(html).toContain("say-tuantuan");
    expect(html).toContain('aria-label="Tuántuan, your panda guide"');
    expect(html).toContain(">团</text>");
    // The speech and its buttons stay in their own column beside the panda.
    expect(html).toContain("say-tuantuan-body");
  });

  it("does not show the panda for another speaker's say step", () => {
    const html = text(
      renderToString(
        <SayStep
          step={{ type: "say", speaker: "narrator", text: "Hello." }}
          lesson={lesson}
          onDone={noop}
        />,
      ),
    );
    expect(html).not.toContain("say-tuantuan");
    expect(html).not.toContain("Tuántuan, your panda guide");
    expect(html).toContain("Hello.");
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
    saveCursor({ lessonId: "hsk1-l01", sceneId: "1.4", stepIndex: 2 });
    saveSpeakAttempt({
      stepKey: "hsk1-l01:1.4:2",
      phase: "passed",
      triesUsed: 0,
      message: "High and flat: that is tone 1.",
    });
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.4");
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

describe("listen and choose step", () => {
  const toneLesson = LessonSchema.parse({
    lesson_id: "hsk1-l01",
    version: 1,
    items: [
      { id: "ma1", kind: "syllable", pinyin: "mā", spoken: "mā", tone: 1, audio: "ma1" },
      { id: "ma2", kind: "syllable", pinyin: "má", spoken: "má", tone: 2, audio: "ma2" },
    ],
    scenes: [
      {
        id: "1.10",
        background: "baggage_carousel",
        steps: [{ type: "say", speaker: "tuantuan", text: "Listen." }],
      },
    ],
  });

  const alwaysStep = {
    type: "listen_choose" as const,
    instruction: "Listen. Tap the syllable you hear.",
    prompt_audio: ["ma1", "ma1", "ma2", "ma2"],
    choices: [{ id: "ma1" }, { id: "ma2" }],
    rounds: 4,
    colours: "always" as const,
    feedback: {
      right: { ma1: "Yes — mā stays flat: tone 1.", ma2: "Yes — má rises: tone 2." },
      wrong: [
        { heard: "ma1", chose: "ma2", text: "You chose má (tone 2, rising)." },
        { heard: "ma2", chose: "ma1", text: "You chose mā (tone 1, high and flat)." },
      ],
    },
  };

  it("shows the instruction, the round counter, Play and the marked choices", () => {
    const html = text(
      renderToString(<ListenChooseStep step={alwaysStep} lesson={toneLesson} onDone={noop} />),
    );
    expect(html).toContain("Listen. Tap the syllable you hear.");
    expect(html).toContain("Round 1 of 4");
    expect(html).toContain(">Play<");
    expect(html).toContain("mā");
    expect(html).toContain("má");
    expect(html).toContain("pinyin-tone-1");
    expect(html).toContain("pinyin-tone-2");
    // Nothing is revealed before the learner answers.
    expect(html).not.toContain("feedback");
    expect(html).not.toContain(">Next<");
  });

  it("hides tone marks and colours before the answer when colours is after_answer", () => {
    const html = text(
      renderToString(
        <ListenChooseStep
          step={{
            ...alwaysStep,
            instruction: "Listen. Tap the tone you hear.",
            choices: [
              { id: "ma1", label: "Tone 1 — high and flat" },
              { id: "ma2", label: "Tone 2 — rising" },
            ],
            colours: "after_answer",
          }}
          lesson={toneLesson}
          onDone={noop}
        />,
      ),
    );
    expect(html).toContain("Tone 1 — high and flat");
    expect(html).toContain("Tone 2 — rising");
    expect(html).not.toContain("mā");
    expect(html).not.toContain("má");
    expect(html).not.toContain("pinyin-tone-");
  });

  it("never shows tone marks when colours is never", () => {
    const html = text(
      renderToString(
        <ListenChooseStep
          step={{
            ...alwaysStep,
            choices: [
              { id: "ma1", label: "Tone 1 — high and flat" },
              { id: "ma2", label: "Tone 2 — rising" },
            ],
            colours: "never",
          }}
          lesson={toneLesson}
          onDone={noop}
        />,
      ),
    );
    expect(html).toContain("Tone 1 — high and flat");
    expect(html).not.toContain("mā");
    expect(html).not.toContain("pinyin-tone-");
  });
});

describe("recap, review and passport steps", () => {
  it("renders the recap card with its title, text and continue label", () => {
    const html = text(
      renderToString(
        <RecapStep
          step={{
            type: "recap",
            title: "Block 2 recap",
            text: "Pinyin writes the sounds; the mark shows the tone.",
            continue_label: "Go on",
          }}
          lesson={lesson}
          onDone={noop}
        />,
      ),
    );
    expect(html).toContain("Block 2 recap");
    expect(html).toContain("Pinyin writes the sounds; the mark shows the tone.");
    expect(html).toContain("Go on");
  });

  it("renders the passport with one stamp per item and a stamp button, no score", () => {
    const html = text(
      renderToString(
        <PassportStep
          step={{ type: "passport", items: ["a1", "o1"] }}
          lesson={lesson}
          stepKey="hsk1-l01:1.14:2"
          onDone={noop}
        />,
      ),
    );
    expect(html).toContain("Passport");
    expect(html).toContain("ā");
    expect(html).toContain("ō");
    expect(html).toContain("Stamp my passport");
    expect(html).not.toContain("score");
    expect(html).not.toContain("Stamped");
  });

  it("renders the review as a numbered series of exercise steps", () => {
    const html = text(
      renderToString(
        <ReviewStep
          step={{
            type: "review",
            min: 4,
            max: 8,
            exercises: [
              {
                type: "trace",
                shape: "dip",
                audio: ["a1"],
                instruction: "Trace the low line.",
                feedback: { right: "Low and steady.", wrong: "Go down, stay low." },
              },
            ],
          }}
          lesson={lesson}
          stepKey="hsk1-l01:1.14:1"
          onDone={noop}
        />,
      ),
    );
    expect(html).toContain("Review 1 of 1");
    expect(html).toContain("Trace the low line.");
    expect(html).toContain("trace-pad");
  });

  it("renders a review with no exercises as a card that can be continued", () => {
    const html = text(
      renderToString(
        <ReviewStep step={{ type: "review", min: 4, max: 8 }} lesson={lesson} onDone={noop} />,
      ),
    );
    expect(html).toContain("This review has no exercises yet.");
    expect(html).toContain("Continue");
  });

  it("shows the trace instruction and feedback from the step when given", () => {
    const html = text(
      renderToString(
        <TraceStep
          step={{
            type: "trace",
            shape: "flat",
            audio: ["a1"],
            instruction: "Trace the flat line. Tap ā to hear it while you draw.",
          }}
          lesson={lesson}
          onDone={noop}
        />,
      ),
    );
    expect(html).toContain("Trace the flat line. Tap ā to hear it while you draw.");
    expect(html).not.toContain("Trace the line while the sound plays.");
  });

  it("shows the speak instruction from the step when given", () => {
    const html = text(
      renderToString(
        <SpeakStep
          step={{
            type: "speak",
            item: "a1",
            mode: "tone",
            max_tries: 2,
            instruction: "Say ā. Open your mouth wide and keep it high and flat.",
          }}
          lesson={lesson}
          onDone={noop}
        />,
      ),
    );
    expect(html).toContain("Say ā. Open your mouth wide and keep it high and flat.");
    expect(html).not.toContain("Say it out loud");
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
