import { describe, expect, it } from "vitest";
import {
  GATE_TIMING,
  gateReducer,
  isAnimationRunning,
  isBarrierOpen,
  phaseDuration,
} from "./gateAnimation";

describe("gate animation state machine", () => {
  it("goes arriving → waiting once the car has parked", () => {
    expect(gateReducer("arriving", { type: "arrived" })).toBe("waiting");
    expect(gateReducer("waiting", { type: "arrived" })).toBe("waiting");
  });

  it("reacts to a wrong tone with not_yet, barrier closed, then returns to waiting", () => {
    const afterMiss = gateReducer("waiting", { type: "miss" });
    expect(afterMiss).toBe("not_yet");
    expect(isBarrierOpen(afterMiss)).toBe(false);
    expect(gateReducer(afterMiss, { type: "not_yet_done" })).toBe("waiting");
    expect(gateReducer("arriving", { type: "miss" })).toBe("not_yet");
  });

  it("opens on a pass, no mic or exhausted tries, then departs", () => {
    expect(gateReducer("waiting", { type: "open" })).toBe("opening");
    expect(isBarrierOpen("opening")).toBe(true);
    expect(isAnimationRunning("opening")).toBe(true);
    expect(gateReducer("opening", { type: "opened" })).toBe("departed");
    expect(isBarrierOpen("departed")).toBe(true);
    expect(isAnimationRunning("departed")).toBe(false);
    expect(gateReducer("departed", { type: "open" })).toBe("departed");
  });

  it("ignores late events once opening or departed", () => {
    expect(gateReducer("departed", { type: "miss" })).toBe("departed");
    expect(gateReducer("opening", { type: "miss" })).toBe("opening");
    expect(gateReducer("departed", { type: "arrived" })).toBe("departed");
    expect(gateReducer("departed", { type: "not_yet_done" })).toBe("departed");
    expect(gateReducer("waiting", { type: "opened" })).toBe("waiting");
  });

  it("resets to arriving, or directly to departed when the gate is already open", () => {
    expect(gateReducer("departed", { type: "reset" })).toBe("arriving");
    expect(gateReducer("arriving", { type: "reset", open: true })).toBe("departed");
  });

  it("uses zero duration with prefers-reduced-motion", () => {
    expect(phaseDuration(GATE_TIMING.arrivalMs, false)).toBe(GATE_TIMING.arrivalMs);
    expect(phaseDuration(GATE_TIMING.openingMs, true)).toBe(0);
    expect(GATE_TIMING.openingMs).toBeGreaterThan(GATE_TIMING.arrivalMs);
  });
});
