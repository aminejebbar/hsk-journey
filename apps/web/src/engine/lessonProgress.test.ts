import { describe, expect, it } from "vitest";
import { LessonSchema } from "@hsk-journey/shared";
import { lessonProgress } from "./lessonProgress";

const lesson = LessonSchema.parse({
  lesson_id: "hsk1-l01",
  version: 1,
  items: [{ id: "a1", kind: "syllable", pinyin: "ā", spoken: "ā", tone: 1, audio: "a1" }],
  scenes: [
    {
      id: "1.1",
      background: "hall",
      steps: [
        { type: "say", speaker: "tuantuan", text: "One." },
        { type: "say", speaker: "tuantuan", text: "Two." },
      ],
    },
    {
      id: "1.2",
      background: "hall",
      steps: [{ type: "say", speaker: "tuantuan", text: "Calibrate." }, { type: "calibrate" }],
    },
    {
      id: "1.3",
      background: "gate",
      steps: [
        { type: "say", speaker: "tuantuan", text: "Three." },
        { type: "speak", item: "a1", mode: "tone" },
      ],
    },
  ],
});

describe("lessonProgress", () => {
  it("counts every scene while calibration is unresolved", () => {
    expect(
      lessonProgress(lesson, { lessonId: "hsk1-l01", sceneId: "1.3", stepIndex: 1 }, false),
    ).toEqual({ current: 6, total: 6 });
  });

  it("leaves the calibration scene out once calibration is resolved", () => {
    expect(
      lessonProgress(lesson, { lessonId: "hsk1-l01", sceneId: "1.1", stepIndex: 0 }, true),
    ).toEqual({ current: 1, total: 4 });
    expect(
      lessonProgress(lesson, { lessonId: "hsk1-l01", sceneId: "1.3", stepIndex: 0 }, true),
    ).toEqual({ current: 3, total: 4 });
    expect(
      lessonProgress(lesson, { lessonId: "hsk1-l01", sceneId: "1.3", stepIndex: 2 }, true),
    ).toEqual({ current: 4, total: 4 });
  });
});
