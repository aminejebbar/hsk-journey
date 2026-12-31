import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  GAME_ROUNDS,
  LEVEL_TIPS,
  correctMessage,
  solvedCount,
  toneCounts,
  wrongMessage,
} from "./rounds";
import { ToneGame } from "./ToneGame";

describe("tone game rounds", () => {
  it("has 12 balanced rounds across three gentle levels", () => {
    expect(GAME_ROUNDS).toHaveLength(12);
    expect(toneCounts(GAME_ROUNDS)).toEqual({ 1: 6, 2: 6 });
    expect(new Set(GAME_ROUNDS.map((round) => round.level))).toEqual(new Set([1, 2, 3]));
    expect(
      GAME_ROUNDS.filter((round) => round.level === 1).every((round) => round.showPinyin),
    ).toBe(true);
    expect(GAME_ROUNDS.filter((round) => round.level > 1).every((round) => !round.showPinyin)).toBe(
      true,
    );
  });

  it("uses the second voice from the approved source", () => {
    const voices = new Set(GAME_ROUNDS.map((round) => round.voice));
    expect(voices).toEqual(new Set([1, 2]));
    expect(GAME_ROUNDS.some((round) => round.audio.endsWith("_v2"))).toBe(true);
  });

  it("counts solved rounds and clamps the progress", () => {
    expect(solvedCount(0, false, 12)).toBe(0);
    expect(solvedCount(0, true, 12)).toBe(1);
    expect(solvedCount(11, true, 12)).toBe(12);
    expect(solvedCount(20, true, 12)).toBe(12);
  });

  it("gives short messages and a tip per level", () => {
    expect(wrongMessage(1)).toContain("high and flat");
    expect(wrongMessage(2)).toContain("rises");
    expect(correctMessage(1)).toContain("high and flat");
    expect(correctMessage(2)).toContain("rising");
    expect(Object.keys(LEVEL_TIPS)).toHaveLength(3);
  });
});

describe("ToneGame", () => {
  it("renders the intro with Tuantuan, the progress bar and a Start button, no score", () => {
    const html = renderToString(<ToneGame />).replace(/<!-- -->/g, "");
    expect(html).toContain("Flat or rising?");
    expect(html).toContain('aria-label="Tuántuan, your panda guide"');
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('aria-label="Game progress"');
    expect(html).toContain("Start");
    expect(html).toContain("no score");
    expect(html).toContain("bamboo-seg");
  });
});
