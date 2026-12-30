import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { lesson } from "../content/lessons";
import { SceneEngine } from "../engine/SceneEngine";
import { CalibrateStep } from "./CalibrateStep";
import { SayStep } from "./SayStep";
import { SpeakStep } from "./SpeakStep";
import { TraceStep } from "./TraceStep";

const noop = () => {};
/** React inserts `<!-- -->` between adjacent text nodes; strip it for readable assertions. */
const text = (html: string) => html.replace(/<!-- -->/g, "");

describe("scene and step components render", () => {
  it("renders the scene engine on the first step of scene 1.2 (calibration) from the lesson JSON", () => {
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.2");
    expect(html).toContain("Tuántuan");
    expect(html).toContain("Say aaa normally, then a bit higher, then a bit lower.");
    expect(html).toContain("Continue");
    expect(html).toContain("Restart lesson");
  });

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
