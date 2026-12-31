import { afterEach, describe, expect, it } from "vitest";
import { playBeep } from "./beep";

class FakeParam {
  value = 0;
  calls: string[] = [];
  setValueAtTime() {
    this.calls.push("set");
    return this;
  }
  exponentialRampToValueAtTime() {
    this.calls.push("ramp");
    return this;
  }
}

class FakeOscillator {
  type = "";
  frequency = new FakeParam();
  connected: unknown[] = [];
  started = 0;
  stopped = 0;
  onended: (() => void) | null = null;
  connect(node: unknown) {
    this.connected.push(node);
  }
  start() {
    this.started += 1;
  }
  stop() {
    this.stopped += 1;
  }
}

class FakeGain {
  gain = new FakeParam();
  connect() {}
}

class FakeFilter {
  type = "";
  frequency = new FakeParam();
  connected: unknown[] = [];
  connect(node: unknown) {
    this.connected.push(node);
  }
}

class FakeAudioContext {
  static instances: FakeAudioContext[] = [];
  currentTime = 0;
  destination = {};
  oscillator = new FakeOscillator();
  filter = new FakeFilter();
  closed = false;
  resumed = false;
  constructor() {
    FakeAudioContext.instances.push(this);
  }
  createOscillator() {
    return this.oscillator;
  }
  createGain() {
    return new FakeGain();
  }
  createBiquadFilter() {
    return this.filter;
  }
  resume() {
    this.resumed = true;
    return Promise.resolve();
  }
  close() {
    this.closed = true;
    return Promise.resolve();
  }
}

afterEach(() => {
  delete (globalThis as { AudioContext?: unknown }).AudioContext;
  FakeAudioContext.instances = [];
});

describe("playBeep", () => {
  it("returns false without throwing when Web Audio is unavailable", () => {
    expect(playBeep()).toBe(false);
  });

  it("plays a softer low-passed 520 Hz sine beep with an envelope and closes the context when it ends", () => {
    (globalThis as { AudioContext?: unknown }).AudioContext = FakeAudioContext;
    expect(playBeep()).toBe(true);
    const context = FakeAudioContext.instances[0]!;
    expect(context.resumed).toBe(true);
    expect(context.oscillator.type).toBe("sine");
    expect(context.oscillator.frequency.value).toBe(520);
    expect(context.filter.type).toBe("lowpass");
    expect(context.filter.frequency.value).toBe(1800);
    expect(context.oscillator.started).toBe(1);
    expect(context.oscillator.stopped).toBe(1);
    context.oscillator.onended?.();
    expect(context.closed).toBe(true);
  });
});
