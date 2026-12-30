import { LessonSchema } from "@hsk-journey/shared";
import { describe, expect, it } from "vitest";
import { applyCalibrationGate, isCalibrationScene } from "./calibrationGate";
import type { Cursor } from "./progress";

const lesson = LessonSchema.parse({
  lesson_id: "hsk1-l01",
  version: 1,
  items: [{ id: "a1", kind: "syllable", pinyin: "ā", spoken: "ā", tone: 1, audio: "a1" }],
  scenes: [
    {
      id: "1.2",
      background: "arrivals_hall",
      steps: [{ type: "calibrate", prompts: ["Say aaa normally"] }],
      next: "1.3",
    },
    {
      id: "1.3",
      background: "security_gate",
      steps: [{ type: "say", speaker: "tuantuan", text: "High and flat, like that beep." }],
    },
  ],
});

const at = (sceneId: string, stepIndex = 0, effect?: string): Cursor => ({
  lessonId: "hsk1-l01",
  sceneId,
  stepIndex,
  ...(effect ? { effect } : {}),
});

describe("isCalibrationScene", () => {
  it("detects a scene with a calibrate step", () => {
    expect(isCalibrationScene(lesson.scenes[0]!)).toBe(true);
    expect(isCalibrationScene(lesson.scenes[1]!)).toBe(false);
  });
});

describe("applyCalibrationGate", () => {
  it("first start: unresolved calibration keeps the player on scene 1.2", () => {
    expect(applyCalibrationGate(lesson, at("1.2", 0), false)).toEqual(at("1.2", 0));
    expect(applyCalibrationGate(lesson, at("1.2", 1), false)).toEqual(at("1.2", 1));
  });

  it("first start: a scene before calibration (1.1) is kept so the lesson starts at the arrival", () => {
    const withArrival = LessonSchema.parse({
      ...lesson,
      scenes: [
        {
          id: "1.1",
          background: "arrivals_hall",
          steps: [{ type: "say", speaker: "tuantuan", text: "Hello." }],
          next: "1.2",
        },
        ...lesson.scenes,
      ],
    });
    expect(applyCalibrationGate(withArrival, at("1.1", 2), false)).toEqual(at("1.1", 2));
    // An old cursor past calibration is still pulled back to 1.2.
    expect(applyCalibrationGate(withArrival, at("1.3", 0), false)).toEqual(at("1.2", 0));
    // Once calibration is resolved, 1.2 is skipped and the lesson continues on 1.3.
    expect(applyCalibrationGate(withArrival, at("1.2", 0), true)).toEqual(at("1.3", 0));
  });

  it("first start: unresolved calibration pulls an old cursor back to scene 1.2", () => {
    expect(applyCalibrationGate(lesson, at("1.3", 2, "open_gate"), false)).toEqual(at("1.2", 0));
  });

  it("completed or skipped: a cursor on scene 1.2 moves to scene 1.3", () => {
    expect(applyCalibrationGate(lesson, at("1.2", 0), true)).toEqual(at("1.3", 0));
    expect(applyCalibrationGate(lesson, at("1.2", 1), true)).toEqual(at("1.3", 0));
  });

  it("completed or skipped: a cursor already on scene 1.3 is unchanged, effect included", () => {
    expect(applyCalibrationGate(lesson, at("1.3", 2, "open_gate"), true)).toEqual(
      at("1.3", 2, "open_gate"),
    );
  });

  it("restart lesson after calibration is resolved lands on scene 1.3", () => {
    const first: Cursor = { lessonId: "hsk1-l01", sceneId: "1.2", stepIndex: 0 };
    expect(applyCalibrationGate(lesson, first, true)).toEqual(at("1.3", 0));
  });

  it("leaves lessons without a calibration scene untouched", () => {
    const plain = LessonSchema.parse({ ...lesson, scenes: [lesson.scenes[1]!] });
    expect(applyCalibrationGate(plain, at("1.3", 0), false)).toEqual(at("1.3", 0));
  });

  it("stays on a calibration scene that has nothing after it", () => {
    const trailing = LessonSchema.parse({ ...lesson, scenes: [lesson.scenes[0]!] });
    expect(applyCalibrationGate(trailing, at("1.2", 0), true)).toEqual(at("1.2", 0));
  });
});
