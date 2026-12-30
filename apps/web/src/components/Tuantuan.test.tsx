import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Tuantuan } from "./Tuantuan";

const text = (html: string) => html.replace(/<!-- -->/g, "");

describe("Tuantuan", () => {
  it("renders the panda as a labelled image with the signature medallion", () => {
    const html = text(renderToString(<Tuantuan />));
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Tuántuan, your panda guide"');
    expect(html).toContain('viewBox="0 0 400 500"');
    expect(html).toContain(">团</text>");
    expect(html).toContain('class="sprout"');
    expect(html).toContain('class="scarf"');
  });

  it("drops the caption under the panda (the name sits next to the speech)", () => {
    const html = text(renderToString(<Tuantuan />));
    expect(html).not.toContain("Tuántuan 团团");
    expect(html).not.toContain("version signature");
  });

  it("takes every colour from the --tuantuan-* tokens and hard-codes none", () => {
    const html = renderToString(<Tuantuan />);
    expect(html).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(html).toContain("var(--tuantuan-dark)");
    expect(html).toContain("var(--tuantuan-scarf)");
    expect(html).toContain("var(--tuantuan-medallion)");
    expect(html).toContain("var(--tuantuan-leaf-light)");
  });

  it("gives each instance its own gradient id so several pandas cannot clash", () => {
    const html = text(
      renderToString(
        <>
          <Tuantuan />
          <Tuantuan />
        </>,
      ),
    );
    const ids = [...html.matchAll(/<linearGradient id="([^"]+)"/g)].map((match) => match[1]);
    expect(ids).toHaveLength(2);
    expect(ids[0]).not.toBe(ids[1]);
    for (const id of ids) {
      expect(id).toMatch(/^tuantuan-body-[A-Za-z0-9_-]+$/);
      expect(html.split(`url(#${id})`).length - 1).toBe(2);
    }
  });
});
