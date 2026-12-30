import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { completeCalibration, skipCalibration } from "../audio/calibration";
import { lesson } from "../content/lessons";
import { saveCursor } from "../engine/progress";
import { SceneEngine } from "../engine/SceneEngine";
import { CalibrateStep } from "./CalibrateStep";
import { SayStep } from "./SayStep";
import { SpeakStep } from "./SpeakStep";
import { TraceStep } from "./TraceStep";

const noop = () => {};
/** React inserts `<!-- -->` between adjacent text nodes; strip it for readable assertions. */
const text = (html: string) => html.replace(/<!-- -->/g, "");

class MemoryStorage {
  private data = new Map<string, string>();
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
}

beforeEach(() => {
  (globalThis as { localStorage?: unknown }).localStorage = new MemoryStorage();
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
