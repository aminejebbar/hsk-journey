// Incremental pitch analysis for the live curve shown while recording.
// Feed raw samples as they arrive; complete analysis windows are turned into
// voiced samples with the same windowing and thresholds as extractPitchFrames.
import { PitchDetector } from "pitchy";
import { VOICE_CONFIG, type VoiceConfig } from "./config.ts";
import { rms, type PitchFrame } from "./pitch.ts";
import { voicedSamples, type VoicedSample } from "./tone.ts";

export interface LivePitchTracker {
  /** Feed a chunk of raw samples; returns the voiced samples found in this chunk. */
  push(samples: Float32Array, sampleRate: number): VoicedSample[];
}

/**
 * Stateful tracker: samples can arrive in any chunk size, the result only
 * depends on the sample stream (frames are taken every `frameSize` samples,
 * exactly like extractPitchFrames).
 */
export function createLivePitchTracker(config: VoiceConfig = VOICE_CONFIG): LivePitchTracker {
  let sampleRate = 0;
  let detector: ReturnType<typeof PitchDetector.forFloat32Array> | null = null;
  let pending = new Float32Array(0);
  let consumed = 0;

  return {
    push(chunk, rate) {
      if (rate !== sampleRate) {
        sampleRate = rate;
        detector = PitchDetector.forFloat32Array(config.frameSize);
        pending = new Float32Array(0);
        consumed = 0;
      }
      if (!detector || chunk.length === 0) return [];

      const merged = new Float32Array(pending.length + chunk.length);
      merged.set(pending);
      merged.set(chunk, pending.length);

      const found: VoicedSample[] = [];
      let offset = 0;
      while (merged.length - offset >= config.frameSize) {
        const window = merged.subarray(offset, offset + config.frameSize);
        const [pitch, clarity] = detector.findPitch(window, sampleRate);
        const hz = Number.isFinite(pitch) && pitch > 0 ? pitch : null;
        const frame: PitchFrame = {
          timeMs: ((consumed + config.frameSize / 2) / sampleRate) * 1000,
          hz,
          clarity,
          rms: rms(window),
        };
        found.push(...voicedSamples([frame], config));
        offset += config.frameSize;
        consumed += config.frameSize;
      }
      pending = merged.slice(offset);
      return found;
    },
  };
}
