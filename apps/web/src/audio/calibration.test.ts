import { beforeEach, describe, expect, it } from "vitest";
import { resetPersistence, setItem } from "../storage/persist";
import {
  clearPitchRange,
  completeCalibration,
  isCalibrationResolved,
  loadCalibrationState,
  loadPitchRange,
  resetCalibration,
  savePitchRange,
  skipCalibration,
} from "./calibration";

beforeEach(() => {
  resetPersistence();
});

describe("pitch range storage", () => {
  it("saves and loads a calibrated range", () => {
    expect(loadPitchRange()).toBeNull();
    savePitchRange({ low: 4, high: 12 });
    expect(loadPitchRange()).toEqual({ low: 4, high: 12 });
  });

  it("clears the saved range", () => {
    savePitchRange({ low: 4, high: 12 });
    clearPitchRange();
    expect(loadPitchRange()).toBeNull();
  });

  it("ignores corrupt or incomplete values", () => {
    setItem("hsk-journey:voice:v1", "{not json");
    expect(loadPitchRange()).toBeNull();
    setItem("hsk-journey:voice:v1", JSON.stringify({ low: 4 }));
    expect(loadPitchRange()).toBeNull();
    setItem("hsk-journey:voice:v1", JSON.stringify({ low: "low", high: 12 }));
    expect(loadPitchRange()).toBeNull();
  });
});

describe("calibration state", () => {
  it("is unresolved at first start", () => {
    expect(loadCalibrationState()).toBe("unresolved");
    expect(isCalibrationResolved()).toBe(false);
  });

  it("completing saves the range and marks calibration resolved", () => {
    completeCalibration({ low: 4, high: 12 });
    expect(loadCalibrationState()).toBe("completed");
    expect(isCalibrationResolved()).toBe(true);
    expect(loadPitchRange()).toEqual({ low: 4, high: 12 });
  });

  it("skipping clears any saved range and marks calibration resolved", () => {
    savePitchRange({ low: 1, high: 2 });
    skipCalibration();
    expect(loadCalibrationState()).toBe("skipped");
    expect(isCalibrationResolved()).toBe(true);
    expect(loadPitchRange()).toBeNull();
  });

  it("reset forgets the state and the range so calibration is asked again", () => {
    completeCalibration({ low: 4, high: 12 });
    resetCalibration();
    expect(loadCalibrationState()).toBe("unresolved");
    expect(isCalibrationResolved()).toBe(false);
    expect(loadPitchRange()).toBeNull();
  });

  it("ignores an unknown stored state", () => {
    setItem("hsk-journey:calibration:v1", "done");
    expect(loadCalibrationState()).toBe("unresolved");
    expect(isCalibrationResolved()).toBe(false);
  });
});
