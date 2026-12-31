import { describe, expect, it } from "vitest";
import {
  EventBatchSchema,
  EventSchema,
  LessonSchema,
  ReviewEventSchema,
  StepSchema,
} from "./schemas.ts";

const validLesson = {
  lesson_id: "hsk1-l01",
  version: 1,
  items: [
    { id: "a1", kind: "syllable", pinyin: "ā", spoken: "ā", tone: 1, audio: "a1" },
    {
      id: "ni3_hao3",
      kind: "word",
      pinyin: "nǐ hǎo",
      spoken: "ní hǎo",
      hanzi: "你好",
      audio: "ni3_hao3",
    },
  ],
  scenes: [
    {
      id: "1.3",
      background: "security_gate",
      steps: [
        { type: "say", speaker: "tuantuan", text: "High and flat, like that beep." },
        { type: "trace", shape: "flat", audio: ["a1"], tip: "Keep it level." },
        {
          type: "speak",
          item: "a1",
          mode: "tone",
          max_tries: 2,
          hint: "Hold the note.",
          on_pass: "open_gate",
        },
      ],
      next: "1.4",
    },
  ],
};

describe("LessonSchema", () => {
  it("accepts a valid lesson", () => {
    const lesson = LessonSchema.parse(validLesson);
    expect(lesson.lesson_id).toBe("hsk1-l01");
    expect(lesson.scenes[0]?.steps).toHaveLength(3);
  });

  it("defaults max_tries to 2 on speak steps", () => {
    const step = StepSchema.parse({ type: "speak", item: "a1", mode: "tone" });
    expect(step.type === "speak" && step.max_tries).toBe(2);
  });

  it("rejects an unknown step type", () => {
    const bad = {
      ...validLesson,
      scenes: [
        {
          id: "1.3",
          background: "security_gate",
          steps: [{ type: "teleport", to: "1.4" }],
        },
      ],
    };
    expect(LessonSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects an invalid tone and an invalid scene id", () => {
    expect(
      LessonSchema.safeParse({
        ...validLesson,
        items: [{ id: "a1", kind: "syllable", pinyin: "ā", spoken: "ā", tone: 6, audio: "a1" }],
      }).success,
    ).toBe(false);
    expect(
      LessonSchema.safeParse({
        ...validLesson,
        scenes: [{ ...validLesson.scenes[0], id: "scene one" }],
      }).success,
    ).toBe(false);
  });
});

describe("Event schemas", () => {
  const reviewEvent = {
    id: "3f9c2a54-6a1e-4c5f-9a3f-2b1d4e5f6a7b",
    kind: "review",
    item_id: "a1",
    skill: "speak",
    rating: "good",
    occurred_at: "2026-12-30T02:00:00.000Z",
  };

  it("accepts a review event and a progress event in a batch", () => {
    const batch = EventBatchSchema.parse({
      events: [
        reviewEvent,
        {
          id: "9b1c2d3e-4f5a-4b6c-8d7e-9f0a1b2c3d4e",
          kind: "progress",
          lesson_id: "hsk1-l01",
          scene_id: "1.3",
          occurred_at: "2026-12-30T02:00:01.000Z",
        },
      ],
    });
    expect(batch.events).toHaveLength(2);
  });

  it("rejects a bad rating, a non-uuid id and a bad timestamp", () => {
    expect(ReviewEventSchema.safeParse({ ...reviewEvent, rating: "easy" }).success).toBe(false);
    expect(ReviewEventSchema.safeParse({ ...reviewEvent, id: "not-a-uuid" }).success).toBe(false);
    expect(ReviewEventSchema.safeParse({ ...reviewEvent, occurred_at: "yesterday" }).success).toBe(
      false,
    );
    expect(EventSchema.safeParse({ ...reviewEvent, skill: "grammar" }).success).toBe(false);
  });

  it("rejects an empty batch", () => {
    expect(EventBatchSchema.safeParse({ events: [] }).success).toBe(false);
  });
});

describe("listen_choose schema", () => {
  const base = {
    type: "listen_choose",
    instruction: "Listen. Tap the tone you hear.",
    prompt_audio: ["ma1", "ma1", "ma2", "ma2"],
    choices: [
      { id: "ma1", label: "Tone 1 — high and flat" },
      { id: "ma2", label: "Tone 2 — rising" },
    ],
    rounds: 4,
    colours: "after_answer",
    feedback: {
      right: { ma1: "Yes — mā, tone 1.", ma2: "Yes — má, tone 2." },
      wrong: [
        { heard: "ma1", chose: "ma2", text: "You chose tone 2." },
        { heard: "ma2", chose: "ma1", text: "You chose tone 1." },
      ],
    },
  };

  it("accepts an instruction, a repeated prompt pool and per-choice feedback", () => {
    const step = StepSchema.parse(base);
    expect(step.type).toBe("listen_choose");
    expect(step.type === "listen_choose" && step.feedback?.wrong).toHaveLength(2);
  });

  it("rejects empty feedback text and an unknown colours mode", () => {
    expect(
      StepSchema.safeParse({
        ...base,
        feedback: { ...base.feedback, wrong: [{ heard: "ma1", chose: "ma2", text: "" }] },
      }).success,
    ).toBe(false);
    expect(StepSchema.safeParse({ ...base, colours: "sometimes" }).success).toBe(false);
  });
});

describe("review, recap, trace and speak extensions", () => {
  it("accepts a recap step and a review step with nested exercises", () => {
    const recap = StepSchema.parse({ type: "recap", text: "You heard tone 1." });
    expect(recap.type).toBe("recap");
    const review = StepSchema.parse({
      type: "review",
      min: 4,
      max: 8,
      exercises: [
        { type: "listen_choose", prompt_audio: ["a1"], choices: [{ id: "a1" }, { id: "o1" }] },
        { type: "speak", item: "a1", mode: "tone", instruction: "Say ā." },
      ],
    });
    expect(review.type === "review" && review.exercises).toHaveLength(2);
  });

  it("rejects a trace exercise in a review, since tracing was removed", () => {
    expect(
      StepSchema.safeParse({
        type: "review",
        exercises: [{ type: "trace", shape: "flat", audio: ["a1"] }],
      }).success,
    ).toBe(false);
  });

  it("accepts a meaning on items and a tone on listening choices", () => {
    const lesson = LessonSchema.parse({
      lesson_id: "hsk1-l01",
      version: 1,
      items: [
        {
          id: "ma1_ma5",
          kind: "word",
          pinyin: "māma",
          spoken: "māma",
          hanzi: "妈妈",
          meaning: "mum",
          audio: "ma1_ma5",
        },
      ],
      scenes: [
        {
          id: "1.11",
          background: "hall",
          steps: [
            {
              type: "listen_choose",
              prompt_audio: ["ma1"],
              choices: [
                { id: "ma1", label: "Tone 1", tone: 1 },
                { id: "ma2", label: "Tone 2", tone: 2 },
              ],
            },
          ],
        },
      ],
    });
    expect(lesson.items[0]?.meaning).toBe("mum");
    const step = lesson.scenes[0]?.steps[0];
    expect(step?.type === "listen_choose" && step.choices[0]?.tone).toBe(1);
  });

  it("rejects a review exercise of an unsupported type", () => {
    expect(
      StepSchema.safeParse({
        type: "review",
        exercises: [{ type: "passport", items: ["a1"] }],
      }).success,
    ).toBe(false);
  });

  it("accepts an instruction on trace and speak steps", () => {
    const trace = StepSchema.parse({
      type: "trace",
      shape: "flat",
      audio: ["a1"],
      instruction: "Trace the flat line.",
      feedback: { right: "Nice and steady.", wrong: "Keep the line level." },
    });
    expect(trace.type === "trace" && trace.instruction).toBe("Trace the flat line.");
    const speak = StepSchema.parse({
      type: "speak",
      item: "a1",
      mode: "tone",
      instruction: "Say ā.",
    });
    expect(speak.type === "speak" && speak.instruction).toBe("Say ā.");
  });
});
