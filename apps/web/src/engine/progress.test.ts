import { beforeEach, describe, expect, it } from "vitest";
import { LessonSchema } from "@hsk-journey/shared";
import { clearCursor, firstCursor, loadCursor, saveCursor } from "./progress";

const lesson = LessonSchema.parse({
  lesson_id: "hsk1-l01",
  version: 1,
  items: [{ id: "a1", kind: "syllable", pinyin: "ā", spoken: "ā", tone: 1, audio: "a1" }],
  scenes: [
    {
      id: "1.3",
      background: "security_gate",
      steps: [
        { type: "say", speaker: "tuantuan", text: "High and flat." },
        { type: "speak", item: "a1", mode: "tone" },
      ],
      next: "1.4",
    },
    {
      id: "1.4",
      background: "hall",
      steps: [{ type: "say", speaker: "tuantuan", text: "Next." }],
    },
  ],
});

class MemoryStorage {
  private data = new Map<string, string>();
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
}

beforeEach(() => {
  (globalThis as { localStorage?: unknown }).localStorage = new MemoryStorage();
});

describe("progress cursor", () => {
  it("starts at the first scene and step", () => {
    expect(loadCursor(lesson)).toEqual({ lessonId: "hsk1-l01", sceneId: "1.3", stepIndex: 0 });
    expect(firstCursor(lesson).sceneId).toBe("1.3");
  });

  it("saves and restores a cursor inside the lesson", () => {
    saveCursor({ lessonId: "hsk1-l01", sceneId: "1.3", stepIndex: 1 });
    expect(loadCursor(lesson)).toEqual({ lessonId: "hsk1-l01", sceneId: "1.3", stepIndex: 1 });
  });

  it("clamps a step index beyond the scene and ignores other lessons or scenes", () => {
    saveCursor({ lessonId: "hsk1-l01", sceneId: "1.3", stepIndex: 99 });
    expect(loadCursor(lesson).stepIndex).toBe(2);

    saveCursor({ lessonId: "hsk1-l02", sceneId: "1.3", stepIndex: 1 });
    expect(loadCursor(lesson)).toEqual(firstCursor(lesson));

    saveCursor({ lessonId: "hsk1-l01", sceneId: "9.9", stepIndex: 1 });
    expect(loadCursor(lesson)).toEqual(firstCursor(lesson));
  });

  it("clears the cursor and tolerates corrupt storage", () => {
    saveCursor({ lessonId: "hsk1-l01", sceneId: "1.4", stepIndex: 0 });
    clearCursor();
    expect(loadCursor(lesson)).toEqual(firstCursor(lesson));

    globalThis.localStorage.setItem("hsk-journey:progress:v2", "{not json");
    expect(loadCursor(lesson)).toEqual(firstCursor(lesson));
  });

  it("ignores a 1.3 cursor saved under the old v1 key so scene 1.2 can be tested", () => {
    globalThis.localStorage.setItem(
      "hsk-journey:progress:v1",
      JSON.stringify({ lessonId: "hsk1-l01", sceneId: "1.3", stepIndex: 2 }),
    );
    expect(loadCursor(lesson)).toEqual({ lessonId: "hsk1-l01", sceneId: "1.3", stepIndex: 0 });
    // With the real lesson (first scene 1.2), a v1 cursor starts at 1.2 instead.
    const withCalibration = LessonSchema.parse({
      ...lesson,
      scenes: [
        {
          id: "1.2",
          background: "arrivals_hall",
          steps: [{ type: "calibrate", prompts: ["Say aaa normally"] }],
          next: "1.3",
        },
        ...lesson.scenes,
      ],
    });
    expect(loadCursor(withCalibration)).toEqual({
      lessonId: "hsk1-l01",
      sceneId: "1.2",
      stepIndex: 0,
    });
  });

  it("keeps the scene effect of a finished scene across a reload", () => {
    saveCursor({ lessonId: "hsk1-l01", sceneId: "1.3", stepIndex: 2, effect: "open_gate" });
    expect(loadCursor(lesson)).toEqual({
      lessonId: "hsk1-l01",
      sceneId: "1.3",
      stepIndex: 2,
      effect: "open_gate",
    });
  });
});
