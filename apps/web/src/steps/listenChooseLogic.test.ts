import { describe, expect, it } from "vitest";
import type { Item, ListenChooseStep } from "@hsk-journey/shared";
import {
  answerLabel,
  buildRounds,
  choiceView,
  feedbackFor,
  replayPlan,
  shuffle,
} from "./listenChooseLogic";

const items: Item[] = [
  { id: "ma1", kind: "syllable", pinyin: "mā", spoken: "mā", tone: 1, audio: "ma1" },
  { id: "ma3", kind: "syllable", pinyin: "mǎ", spoken: "mǎ", tone: 3, audio: "ma3" },
  { id: "ma1_ma5", kind: "word", pinyin: "māma", spoken: "māma", hanzi: "妈妈", audio: "ma1_ma5" },
];

const step: ListenChooseStep = {
  type: "listen_choose",
  instruction: "Listen. Tap the tone you hear.",
  prompt_audio: ["ma1", "ma1", "ma1", "ma3", "ma3", "ma3"],
  choices: [
    { id: "ma1", label: "Tone 1 — high and flat" },
    { id: "ma3", label: "Tone 3 — low" },
  ],
  rounds: 6,
  colours: "after_answer",
  feedback: {
    right: { ma1: "Yes — mā, tone 1: high and flat.", ma3: "Yes — mǎ, tone 3: low." },
    wrong: [
      { heard: "ma1", chose: "ma3", text: "You chose tone 3 (low). This one is mā, tone 1." },
      {
        heard: "ma3",
        chose: "ma1",
        text: "You chose tone 1 (high and flat). This one is mǎ, tone 3.",
      },
    ],
  },
};

/** Deterministic pseudo-random source (mulberry32) so shuffles are repeatable in tests. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("shuffle", () => {
  it("returns a permutation without changing the input", () => {
    const input = ["a", "b", "c", "d", "e"];
    const output = shuffle(input, seeded(7));
    expect([...output].sort()).toEqual([...input].sort());
    expect(input).toEqual(["a", "b", "c", "d", "e"]);
    expect(output).not.toEqual(input);
  });
});

describe("buildRounds", () => {
  it("keeps a balanced pool balanced: each prompt appears the same number of times", () => {
    for (let seed = 1; seed <= 20; seed++) {
      const rounds = buildRounds(step.prompt_audio, 6, seeded(seed));
      expect(rounds).toHaveLength(6);
      expect(rounds.filter((id) => id === "ma1")).toHaveLength(3);
      expect(rounds.filter((id) => id === "ma3")).toHaveLength(3);
    }
  });

  it("shuffles the order on every play", () => {
    const first = buildRounds(step.prompt_audio, 6, seeded(1)).join(",");
    const second = buildRounds(step.prompt_audio, 6, seeded(2)).join(",");
    expect(first).not.toBe(second);
  });

  it("defaults to the pool length, accepts an explicit round count and cycles a short pool", () => {
    expect(buildRounds(["ma1", "ma2"], undefined, seeded(3))).toHaveLength(2);
    expect(buildRounds("ma1", 1, seeded(3))).toEqual(["ma1"]);
    const cycled = buildRounds(["ma1", "ma2"], 5, seeded(4));
    expect(cycled).toHaveLength(5);
    // Two full shuffled passes plus one extra prompt: each id appears 2 or 3 times.
    const ones = cycled.filter((id) => id === "ma1").length;
    expect([2, 3]).toContain(ones);
  });
});

describe("feedbackFor", () => {
  it("returns the right message for a hit", () => {
    expect(feedbackFor(step, "ma1", "ma1", "Tone 1 — high and flat")).toEqual({
      correct: true,
      message: "Yes — mā, tone 1: high and flat.",
    });
  });

  it("returns the written explanation for every wrong choice", () => {
    expect(feedbackFor(step, "ma1", "ma3", "Tone 1 — high and flat").message).toBe(
      "You chose tone 3 (low). This one is mā, tone 1.",
    );
    expect(feedbackFor(step, "ma3", "ma1", "Tone 3 — low").message).toBe(
      "You chose tone 1 (high and flat). This one is mǎ, tone 3.",
    );
  });

  it("falls back to naming the answer when no feedback was written", () => {
    const bare: ListenChooseStep = { ...step, feedback: undefined };
    expect(feedbackFor(bare, "ma1", "ma1", "mā")).toEqual({ correct: true, message: "Yes." });
    expect(feedbackFor(bare, "ma1", "ma3", "mā")).toEqual({
      correct: false,
      message: "Not this one. The answer is mā.",
    });
  });
});

describe("choiceView", () => {
  const blind = step.choices[0]!;
  const item = items[0];

  it("always: shows the label with its tone colour from the start", () => {
    expect(choiceView(blind, item, "always", false)).toEqual({
      primary: "Tone 1 — high and flat",
      secondary: null,
      tone: 1,
    });
  });

  it("after_answer: hides the tone mark and colour until the answer, then reveals them", () => {
    expect(choiceView(blind, item, "after_answer", false)).toEqual({
      primary: "Tone 1 — high and flat",
      secondary: null,
      tone: null,
    });
    expect(choiceView(blind, item, "after_answer", true)).toEqual({
      primary: "mā",
      secondary: "Tone 1 — high and flat",
      tone: 1,
    });
  });

  it("never: keeps the mark-free label and never shows a tone colour", () => {
    expect(choiceView(blind, item, "never", true)).toEqual({
      primary: "Tone 1 — high and flat",
      secondary: null,
      tone: null,
    });
  });

  it("falls back to the item pinyin when a choice has no label", () => {
    const unlabelled = { id: "ma1" };
    expect(choiceView(unlabelled, item, "always", false)).toEqual({
      primary: "mā",
      secondary: null,
      tone: 1,
    });
    expect(choiceView(unlabelled, items[2], "always", false).tone).toBeNull();
  });
});

describe("answerLabel", () => {
  it("prefers the choice label, then the item pinyin, then the audio id", () => {
    expect(answerLabel(step, { items }, "ma1")).toBe("Tone 1 — high and flat");
    expect(
      answerLabel({ ...step, choices: [{ id: "ma1" }, { id: "ma3" }] }, { items }, "ma1"),
    ).toBe("mā");
    expect(
      answerLabel({ ...step, choices: [{ id: "zz9" }, { id: "ma3" }] }, { items }, "zz9"),
    ).toBe("zz9");
  });
});

describe("replayPlan", () => {
  it("plays nothing after a correct answer", () => {
    expect(replayPlan(true, "ma1", "ma1")).toEqual([]);
  });

  it("plays the correct sound then the chosen one after a wrong answer", () => {
    expect(replayPlan(false, "ma1", "ma2")).toEqual(["ma1", "ma2"]);
  });
});
