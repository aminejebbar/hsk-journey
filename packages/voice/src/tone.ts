import { VOICE_CONFIG, type VoiceConfig } from "./config.ts";
import type { PitchFrame } from "./pitch.ts";

export type Verdict = "pass" | "adjust" | "not_heard";
export type ToneNumber = 1 | 2 | 3 | 4;
export type AdjustReason = "unsteady" | "too_low";

/** A pitch range in semitones relative to 100 Hz. */
export interface PitchRange {
  low: number;
  high: number;
}

/** One voiced frame, converted to semitones relative to 100 Hz. */
export interface VoicedSample {
  timeMs: number;
  semitone: number;
}

export interface ContourStats {
  voicedFrames: number;
  /** Time between the first and last voiced frame, milliseconds. */
  durationMs: number;
  medianSemitone: number;
  /** Highest minus lowest semitone. */
  rangeSemitones: number;
  /** Mean of the last third minus mean of the first third, semitones. */
  driftSemitones: number;
  /** Least-squares slope over time, semitones per second. */
  slopeSemitonesPerSecond: number;
}

export interface ToneResult {
  verdict: Verdict;
  /** Why the try needs adjusting; absent for pass and not_heard. */
  reason?: AdjustReason;
  stats?: ContourStats;
}

/** Convert Hz to semitones relative to 100 Hz (so 100 Hz = 0, 200 Hz = 12). */
export function hzToSemitone(hz: number): number {
  return 12 * Math.log2(hz / 100);
}

/** Keep only frames that look like a clear human voice. */
export function voicedSamples(
  frames: PitchFrame[],
  config: VoiceConfig = VOICE_CONFIG,
): VoicedSample[] {
  const samples: VoicedSample[] = [];
  for (const frame of frames) {
    if (frame.hz === null) continue;
    if (frame.hz < config.minHz || frame.hz > config.maxHz) continue;
    if (frame.clarity < config.minClarity) continue;
    if (frame.rms < config.minRms) continue;
    samples.push({ timeMs: frame.timeMs, semitone: hzToSemitone(frame.hz) });
  }
  return samples;
}

function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((total, value) => total + value, 0) / values.length;
}

export function summarizeContour(samples: VoicedSample[]): ContourStats | null {
  if (samples.length === 0) return null;

  const semitones = samples.map((sample) => sample.semitone);
  const sorted = [...semitones].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 0 ? (sorted[middle - 1]! + sorted[middle]!) / 2 : sorted[middle]!;

  const first = samples[0]!;
  const last = samples[samples.length - 1]!;
  const third = Math.max(1, Math.floor(samples.length / 3));
  const startMean = mean(semitones.slice(0, third));
  const endMean = mean(semitones.slice(semitones.length - third));

  const meanTime = mean(samples.map((sample) => sample.timeMs));
  const meanSemitone = mean(semitones);
  let covariance = 0;
  let variance = 0;
  for (const sample of samples) {
    const dt = (sample.timeMs - meanTime) / 1000;
    covariance += dt * (sample.semitone - meanSemitone);
    variance += dt * dt;
  }

  return {
    voicedFrames: samples.length,
    durationMs: last.timeMs - first.timeMs,
    medianSemitone: median,
    rangeSemitones: sorted[sorted.length - 1]! - sorted[0]!,
    driftSemitones: endMean - startMean,
    slopeSemitonesPerSecond: variance === 0 ? 0 : covariance / variance,
  };
}

function quantile(sorted: number[], p: number): number {
  if (sorted.length === 1) return sorted[0]!;
  const position = (sorted.length - 1) * Math.min(Math.max(p, 0), 1);
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  if (lower === upper) return sorted[lower]!;
  return sorted[lower]! + (sorted[upper]! - sorted[lower]!) * (position - lower);
}

/** Concatenate voiced samples from several takes into one calibration set. */
export function combineVoicedSamples(takes: VoicedSample[][]): VoicedSample[] {
  return takes.flat();
}

/**
 * Comfortable pitch range from a calibration recording: low and high percentiles
 * of the voiced frames, in semitones. Returns null when too little was voiced.
 */
export function calibrateRange(
  samples: VoicedSample[],
  config: VoiceConfig = VOICE_CONFIG,
): PitchRange | null {
  if (samples.length < config.minVoicedFrames) return null;
  const sorted = samples.map((sample) => sample.semitone).sort((a, b) => a - b);
  const low = quantile(sorted, config.calibration.lowPercentile);
  const high = quantile(sorted, config.calibration.highPercentile);
  return { low, high: Math.max(high, low) };
}

/** Where a pitch sits inside a calibrated range: 0 at the bottom, 1 at the top. */
export function positionInRange(semitone: number, range: PitchRange): number {
  const span = range.high - range.low;
  if (span <= 0) return 0.5;
  return Math.min(Math.max((semitone - range.low) / span, 0), 1);
}

export interface ClassifyOptions {
  config?: VoiceConfig;
  /** Calibrated comfortable range of the speaker, when known. */
  range?: PitchRange | null;
}

/**
 * Classify one speaking try.
 * Only tone 1 is assessed in this slice (M1.4); other tones are rejected with a
 * RangeError and callers must treat them as "any voice input passes".
 */
export function classifyTone(
  samples: VoicedSample[],
  expectedTone: ToneNumber,
  options: ClassifyOptions = {},
): ToneResult {
  if (expectedTone !== 1) {
    throw new RangeError(
      `Tone ${expectedTone} is not assessed yet: only tone 1 is implemented (M1.4).`,
    );
  }
  const config = options.config ?? VOICE_CONFIG;
  const stats = summarizeContour(samples);

  if (
    !stats ||
    stats.voicedFrames < config.minVoicedFrames ||
    stats.durationMs < config.minVoicedMs
  ) {
    return { verdict: "not_heard", stats: stats ?? undefined };
  }

  if (
    stats.rangeSemitones > config.tone1.maxRangeSemitones ||
    Math.abs(stats.driftSemitones) > config.tone1.maxDriftSemitones
  ) {
    return { verdict: "adjust", reason: "unsteady", stats };
  }

  if (
    options.range &&
    positionInRange(stats.medianSemitone, options.range) < config.tone1.minPositionInRange
  ) {
    return { verdict: "adjust", reason: "too_low", stats };
  }

  return { verdict: "pass", stats };
}
