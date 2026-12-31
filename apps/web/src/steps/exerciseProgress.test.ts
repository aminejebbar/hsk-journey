import { beforeEach, describe, expect, it } from "vitest";
import { resetPersistence } from "../storage/persist";
import {
  clearListenProgress,
  loadListenProgress,
  saveListenProgress,
  type ListenProgress,
} from "./listenProgress";
import { clearReviewProgress, loadReviewProgress, saveReviewProgress } from "./reviewProgress";

beforeEach(() => {
  resetPersistence();
});

describe("listen exercise progress", () => {
  const progress: ListenProgress = {
    rounds: ["ma1", "ma2", "ma1"],
    roundIndex: 1,
    answer: { chose: "ma1", correct: false, message: "Not this one." },
    misses: { ma2: 1 },
  };

  it("saves and restores the round, answer and misses per step key", () => {
    saveListenProgress("lesson:1.10:1", progress);
    expect(loadListenProgress("lesson:1.10:1")).toEqual(progress);
    expect(loadListenProgress("lesson:other:1")).toBeNull();
  });

  it("clears the saved progress when the exercise is finished", () => {
    saveListenProgress("lesson:1.10:1", progress);
    clearListenProgress("lesson:1.10:1");
    expect(loadListenProgress("lesson:1.10:1")).toBeNull();
  });

  it("ignores corrupt or empty saved data", () => {
    expect(loadListenProgress("")).toBeNull();
    saveListenProgress("lesson:1.10:2", { ...progress, rounds: [] });
    expect(loadListenProgress("lesson:1.10:2")).toBeNull();
  });
});

describe("review progress", () => {
  it("saves and restores the order and position", () => {
    saveReviewProgress("lesson:1.14:1", { order: [2, 0, 1], position: 1 });
    expect(loadReviewProgress("lesson:1.14:1", 3)).toEqual({ order: [2, 0, 1], position: 1 });
    expect(loadReviewProgress("lesson:1.14:1", 2)).toBeNull();
  });

  it("clears the saved progress when the review is finished", () => {
    saveReviewProgress("lesson:1.14:1", { order: [0, 1], position: 0 });
    clearReviewProgress("lesson:1.14:1");
    expect(loadReviewProgress("lesson:1.14:1", 2)).toBeNull();
  });
});
