import { describe, expect, it } from "vitest";
import { extractPitchFrames, rms } from "./pitch.ts";
import { classifyTone, hzToSemitone, voicedSamples } from "./tone.ts";

const SAMPLE_RATE = 48_000;

function sine(frequency: number, seconds: number, amplitude = 0.3): Float32Array {
  const length = Math.floor(SAMPLE_RATE * seconds);
  const samples = new Float32Array(length);
  for (let index = 0; index < length; index += 1) {
    samples[index] = amplitude * Math.sin((2 * Math.PI * frequency * index) / SAMPLE_RATE);
  }
  return samples;
}

describe("rms", () => {
  it("is zero for silence and positive for a tone", () => {
    expect(rms(new Float32Array(1024))).toBe(0);
    expect(rms(sine(200, 0.1))).toBeGreaterThan(0.1);
  });
});

describe("extractPitchFrames", () => {
  it("finds the pitch of a 200 Hz sine wave", () => {
    const frames = extractPitchFrames(sine(200, 1), SAMPLE_RATE);
    expect(frames.length).toBeGreaterThan(20);
    const samples = voicedSamples(frames);
    expect(samples.length).toBeGreaterThan(15);
    const hzValues = samples.map((sample) => 100 * 2 ** (sample.semitone / 12));
    const median = [...hzValues].sort((a, b) => a - b)[Math.floor(hzValues.length / 2)]!;
    expect(median).toBeGreaterThan(190);
    expect(median).toBeLessThan(210);
  });

  it("finds no pitch in silence", () => {
    const frames = extractPitchFrames(new Float32Array(SAMPLE_RATE), SAMPLE_RATE);
    expect(frames.length).toBeGreaterThan(20);
    expect(voicedSamples(frames)).toHaveLength(0);
  });

  it("returns nothing for recordings shorter than one window", () => {
    expect(extractPitchFrames(new Float32Array(512), SAMPLE_RATE)).toEqual([]);
  });

  it("rejects a low flat 100 Hz hum as tone 1 once a calibrated range is known", () => {
    const hum = voicedSamples(extractPitchFrames(sine(100, 1), SAMPLE_RATE));
    expect(hum.length).toBeGreaterThan(15);

    // With a calibrated comfortable range (say 150-300 Hz), 100 Hz sits below it.
    const range = { low: hzToSemitone(150), high: hzToSemitone(300) };
    const result = classifyTone(hum, 1, { range });
    expect(result.verdict).toBe("adjust");
    expect(result.reason).toBe("too_low");
  });

  it("still passes the same hum when no calibrated range exists (contour-only, documented limitation)", () => {
    const hum = voicedSamples(extractPitchFrames(sine(100, 1), SAMPLE_RATE));
    expect(classifyTone(hum, 1).verdict).toBe("pass");
  });
});
