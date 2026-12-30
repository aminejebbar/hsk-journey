import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GatePhase } from "./gateAnimation";
import { SceneBackdrop } from "./SceneBackdrop";

const render = (phase: GatePhase) =>
  renderToString(<SceneBackdrop background="security_gate" phase={phase} />);

describe("SceneBackdrop security gate", () => {
  it("draws the scaled SVG gate and car with the barrier closed while arriving, waiting or reacting", () => {
    for (const phase of ["arriving", "waiting", "not_yet"] as const) {
      const html = render(phase);
      expect(html).toContain(`data-phase="${phase}"`);
      expect(html).toContain('data-open="false"');
      expect(html).toContain('viewBox="0 0 300 200"');
      expect(html).toContain('class="gate-arm"');
      expect(html).toContain('class="gate-car"');
      expect(html).toContain('class="car-body"');
      expect(html).toContain('x="152"');
    }
  });

  it("marks the gate open while opening and after the car has left", () => {
    for (const phase of ["opening", "departed"] as const) {
      const html = render(phase);
      expect(html).toContain(`data-phase="${phase}"`);
      expect(html).toContain('data-open="true"');
    }
  });

  it("renders nothing for backgrounds without art, so no empty box takes space", () => {
    const html = renderToString(<SceneBackdrop background="arrivals_hall" phase="waiting" />);
    expect(html).not.toContain("gate-arm");
    expect(html).not.toContain("backdrop");
  });
});
