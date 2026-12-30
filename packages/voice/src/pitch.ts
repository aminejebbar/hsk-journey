import { PitchDetector } from "pitchy";
import { VOICE_CONFIG, type VoiceConfig } from "./config.ts";

/** One analysis window of a recording. */
export interface PitchFrame {
  /** Centre time from the start of the recording, milliseconds. */
  timeMs: number;
  /** Fundamental in Hz, or null when no pitch was found. */
  hz: number | null;
  /** Periodicity clarity from pitchy (0..1). */
  clarity: number;
  /** RMS level of the window. */
  rms: number;
}

/** Root-mean-square level of a window of samples. */
export function rms(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  let sum = 0;
  for (const sample of samples) sum += sample * sample;
  return Math.sqrt(sum / samples.length);
}

/**
 * Run pitch detection (pitchy, YIN-based) over a recording and return one frame
 * per analysis window. Pure: same input, same output, works in Node and browser.
 */
export function extractPitchFrames(
  samples: Float32Array,
  sampleRate: number,
  config: VoiceConfig = VOICE_CONFIG,
): PitchFrame[] {
  const frameSize = config.frameSize;
  const frames: PitchFrame[] = [];
  if (samples.length < frameSize || sampleRate <= 0) return frames;

  const detector = PitchDetector.forFloat32Array(frameSize);
  for (let start = 0; start + frameSize <= samples.length; start += frameSize) {
    const window = samples.subarray(start, start + frameSize);
    const level = rms(window);
    const [pitch, clarity] = detector.findPitch(window, sampleRate);
    const hz = Number.isFinite(pitch) && pitch > 0 ? pitch : null;
    const timeMs = ((start + frameSize / 2) / sampleRate) * 1000;
    frames.push({ timeMs, hz, clarity, rms: level });
  }
  return frames;
}
