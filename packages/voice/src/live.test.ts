import { describe, expect, it } from "vitest";
import { VOICE_CONFIG } from "./config.ts";
import { createLivePitchTracker } from "./live.ts";
import { extractPitchFrames } from "./pitch.ts";
import { voicedSamples } from "./tone.ts";

const RATE = 48000;

function sine(frequency: number, seconds: number): Float32Array {
  const samples = new Float32Array(Math.floor(RATE * seconds));
  for (let index = 0; index < samples.length; index += 1) {
    samples[index] = 0.5 * Math.sin((2 * Math.PI * frequency * index) / RATE);
  }
  return samples;
}

describe("createLivePitchTracker", () => {
  it("matches the batch analysis on the same stream", () => {
    const samples = sine(220, 0.5);
    const batch = voicedSamples(extractPitchFrames(samples, RATE));
    const tracker = createLivePitchTracker();
    const live = [];
    for (let offset = 0; offset < samples.length; offset += 128) {
      live.push(...tracker.push(samples.subarray(offset, offset + 128), RATE));
    }
    expect(live).toEqual(batch);
    expect(live.length).toBeGreaterThan(0);
  });

  it("gives the same result whatever the chunk size", () => {
    const samples = sine(220, 0.4);
    const small = createLivePitchTracker();
    const large = createLivePitchTracker();
    const fromSmall = [];
    const fromLarge = [];
    for (let offset = 0; offset < samples.length; offset += 128) {
      fromSmall.push(...small.push(samples.subarray(offset, offset + 128), RATE));
    }
    for (let offset = 0; offset < samples.length; offset += 1000) {
      fromLarge.push(...large.push(samples.subarray(offset, offset + 1000), RATE));
    }
    expect(fromSmall).toEqual(fromLarge);
  });

  it("returns nothing for silence", () => {
    const tracker = createLivePitchTracker();
    expect(tracker.push(new Float32Array(4800), RATE)).toEqual([]);
  });

  it("emits samples progressively as chunks arrive", () => {
    const tracker = createLivePitchTracker();
    const samples = sine(220, 0.3);
    const boundary = VOICE_CONFIG.frameSize * 4;
    const first = tracker.push(samples.subarray(0, boundary), RATE);
    const second = tracker.push(samples.subarray(boundary), RATE);
    expect(first.length).toBeGreaterThan(0);
    expect(second.length).toBeGreaterThan(0);
    expect(second[0]!.timeMs).toBeGreaterThan(first[first.length - 1]!.timeMs);
  });
});
