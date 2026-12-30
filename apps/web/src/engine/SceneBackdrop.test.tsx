import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SceneBackdrop } from "./SceneBackdrop";

describe("SceneBackdrop security gate", () => {
  it("draws a scaled SVG gate with the barrier hinged on the left post, closed by default", () => {
    const html = renderToString(<SceneBackdrop background="security_gate" effect={null} />);
    expect(html).toContain('data-open="false"');
    expect(html).toContain('viewBox="0 0 300 200"');
    expect(html).toContain('class="gate-arm"');
    expect(html).toContain('x="66" y="131" width="162" height="10"');
    expect(html).toContain('class="gate-post" x="60"');
    expect(html).toContain('class="gate-post" x="228"');
  });

  it("marks the gate open when the open_gate effect fires", () => {
    const html = renderToString(<SceneBackdrop background="security_gate" effect="open_gate" />);
    expect(html).toContain('data-open="true"');
  });

  it("renders a plain backdrop for other backgrounds", () => {
    const html = renderToString(<SceneBackdrop background="arrivals_hall" effect={null} />);
    expect(html).not.toContain("gate-arm");
  });
});
