import {
  classifyTone,
  extractPitchFrames,
  voicedSamples,
  type PitchRange,
  type ToneResult,
  type VoicedSample,
} from "@hsk-journey/voice";

/** Analyse one recorded try for tone 1. Pure: samples in, verdict out. */
export function analyzeTone1Recording(
  samples: Float32Array,
  sampleRate: number,
  range: PitchRange | null,
): ToneResult {
  const frames = extractPitchFrames(samples, sampleRate);
  const voiced = voicedSamples(frames);
  return classifyTone(voiced, 1, { range });
}

/** Voiced pitch samples of a recording, for drawing the learner's curve. */
export function recordingContour(samples: Float32Array, sampleRate: number): VoicedSample[] {
  return voicedSamples(extractPitchFrames(samples, sampleRate));
}
