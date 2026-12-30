import { describe, expect, it } from "vitest";
import { VOICE_CONFIG, type VoiceConfig } from "./config.ts";
import {
  calibrateRange,
  classifyTone,
  combineVoicedSamples,
  hzToSemitone,
  positionInRange,
  voicedSamples,
} from "./tone.ts";
import type { VoicedSample } from "./tone.ts";

/** Build voiced samples with a pitch contour: semitone(t) from a list of per-frame semitones. */
function samplesFrom(semitones: number[], stepMs = 20): VoicedSample[] {
  return semitones.map((semitone, index) => ({ timeMs: index * stepMs, semitone }));
}

function flat(value: number, count = 30): VoicedSample[] {
  return samplesFrom(new Array<number>(count).fill(value));
}

describe("hzToSemitone", () => {
  it("maps 100 Hz to 0 and octaves to 12 semitones", () => {
    expect(hzToSemitone(100)).toBe(0);
    expect(hzToSemitone(200)).toBeCloseTo(12, 6);
    expect(hzToSemitone(400)).toBeCloseTo(24, 6);
  });
});

describe("voicedSamples", () => {
  const base = { timeMs: 0, hz: 150, clarity: 0.95, rms: 0.1 };
  it("keeps clear, loud, in-range frames and drops the rest", () => {
    const samples = voicedSamples([
      base,
      { ...base, clarity: 0.5 },
      { ...base, rms: 0.001 },
      { ...base, hz: null },
      { ...base, hz: 40 },
      { ...base, hz: 900 },
    ]);
    expect(samples).toHaveLength(1);
    expect(samples[0]!.semitone).toBeCloseTo(hzToSemitone(150), 6);
  });
});

describe("classifyTone (tone 1)", () => {
  it("passes a steady flat sound", () => {
    const result = classifyTone(flat(8), 1);
    expect(result.verdict).toBe("pass");
    expect(result.stats?.voicedFrames).toBe(30);
  });

  it("asks to adjust a rising contour", () => {
    const rising = samplesFrom(Array.from({ length: 30 }, (_, index) => 6 + index * 0.15));
    const result = classifyTone(rising, 1);
    expect(result.verdict).toBe("adjust");
    expect(result.reason).toBe("unsteady");
  });

  it("asks to adjust a falling contour", () => {
    const falling = samplesFrom(Array.from({ length: 30 }, (_, index) => 12 - index * 0.15));
    const result = classifyTone(falling, 1);
    expect(result.verdict).toBe("adjust");
    expect(result.reason).toBe("unsteady");
  });

  it("asks to adjust a wobbly contour even when start and end match", () => {
    const wobble = samplesFrom(
      Array.from({ length: 30 }, (_, index) => (index % 2 === 0 ? 7 : 12)),
    );
    const result = classifyTone(wobble, 1);
    expect(result.verdict).toBe("adjust");
    expect(result.reason).toBe("unsteady");
  });

  it("returns not_heard for silence or a sound that is too short", () => {
    expect(classifyTone([], 1).verdict).toBe("not_heard");
    expect(classifyTone(flat(8, 5), 1).verdict).toBe("not_heard");
  });

  it("uses a calibrated range to ask for a higher start", () => {
    const range = { low: 0, high: 12 };
    expect(classifyTone(flat(2), 1, { range }).reason).toBe("too_low");
    expect(classifyTone(flat(2), 1, { range }).verdict).toBe("adjust");
    expect(classifyTone(flat(9), 1, { range }).verdict).toBe("pass");
  });

  it("respects custom thresholds from the config", () => {
    const strict: VoiceConfig = {
      ...VOICE_CONFIG,
      tone1: { ...VOICE_CONFIG.tone1, maxRangeSemitones: 0.5 },
    };
    const slightlyWobbly = samplesFrom(
      Array.from({ length: 20 }, (_, index) => (index % 2 === 0 ? 7 : 8)),
    );
    expect(classifyTone(slightlyWobbly, 1).verdict).toBe("pass");
    expect(classifyTone(slightlyWobbly, 1, { config: strict }).verdict).toBe("adjust");
  });

  it("refuses tones that are not implemented yet", () => {
    expect(() => classifyTone(flat(8), 2)).toThrow(RangeError);
  });
});

describe("calibrateRange and positionInRange", () => {
  it("returns null when too little was voiced", () => {
    expect(calibrateRange(flat(8, 3))).toBeNull();
  });

  it("calibrates across three takes (normal, higher, lower) combined", () => {
    const normal = flat(7, 15);
    const higher = flat(12, 15);
    const lower = flat(4, 15);
    const combined = combineVoicedSamples([normal, higher, lower]);
    expect(combined).toHaveLength(45);
    const range = calibrateRange(combined);
    expect(range).not.toBeNull();
    expect(range!.low).toBe(4);
    expect(range!.high).toBe(12);
    expect(positionInRange(7, range!)).toBeCloseTo((7 - 4) / 8, 6);
  });

  it("takes low and high percentiles of the voiced pitch", () => {
    const samples = samplesFrom(Array.from({ length: 21 }, (_, index) => index));
    const range = calibrateRange(samples);
    expect(range).not.toBeNull();
    expect(range!.low).toBeCloseTo(2, 6);
    expect(range!.high).toBeCloseTo(18, 6);
    expect(positionInRange(10, range!)).toBeCloseTo(0.5, 6);
    expect(positionInRange(-50, range!)).toBe(0);
    expect(positionInRange(500, range!)).toBe(1);
  });
});
