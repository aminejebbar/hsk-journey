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
