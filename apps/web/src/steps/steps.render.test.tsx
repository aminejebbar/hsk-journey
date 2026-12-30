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
  it("renders the scene engine on the first step of scene 1.3 from the lesson JSON", () => {
    const html = text(renderToString(<SceneEngine lesson={lesson} />));
    expect(html).toContain("Scene 1.3");
    expect(html).toContain("Tuántuan");
    expect(html).toContain("High and flat, like that beep.");
    expect(html).toContain("Continue");
    expect(html).toContain("security_gate");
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

  it("renders the calibrate step with the privacy sentence before any prompt", () => {
    const html = text(
      renderToString(
        <CalibrateStep
          step={{ type: "calibrate", prompts: ["Say aaa."] }}
          lesson={lesson}
          onDone={noop}
        />,
      ),
    );
    expect(html).toContain("Say aaa.");
    expect(html).toContain("Your voice is analysed on your device and never sent.");
    expect(html).toContain("Skip");
  });
});
