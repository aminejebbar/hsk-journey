/**
 * Tunable thresholds for pitch capture and tone analysis.
 * Every magic number used by the voice pipeline lives here, nowhere else.
 */
export interface VoiceConfig {
  /** Analysis window in samples (power of two, pitchy requirement). */
  frameSize: number;
  /** Length of one speaking try, milliseconds. */
  captureMs: number;
  /** Clarity below this value (0..1) marks a frame as unclear. */
  minClarity: number;
  /** RMS below this value marks a frame as silence. */
  minRms: number;
  /** Plausible human pitch range, Hz. */
  minHz: number;
  maxHz: number;
  /** A try counts as "heard" only with at least this many voiced frames and duration. */
  minVoicedFrames: number;
  minVoicedMs: number;
  calibration: {
    /** Percentiles of voiced pitch used as the comfortable range. */
    lowPercentile: number;
    highPercentile: number;
  };
  tone1: {
    /** Maximum pitch span (max - min, semitones) allowed for a flat tone. */
    maxRangeSemitones: number;
    /** Maximum drift between the first and last third of the sound (semitones). */
    maxDriftSemitones: number;
    /** With a calibrated range, tone 1 should sit in the upper part: 0 = bottom, 1 = top. */
    minPositionInRange: number;
  };
}

export const VOICE_CONFIG: VoiceConfig = {
  frameSize: 1024,
  captureMs: 1500,
  minClarity: 0.85,
  minRms: 0.01,
  minHz: 70,
  maxHz: 500,
  minVoicedFrames: 12,
  minVoicedMs: 250,
  calibration: {
    lowPercentile: 0.1,
    highPercentile: 0.9,
  },
  tone1: {
    maxRangeSemitones: 3,
    maxDriftSemitones: 1.5,
    minPositionInRange: 0.45,
  },
};
