import { VOICE_CONFIG, type VoicedSample } from "@hsk-journey/voice";
import {
  CURVE_HEIGHT,
  CURVE_PADDING,
  CURVE_WIDTH,
  curvePath,
  curveScale,
  semitoneToY,
} from "./pitchCurveMath";

export interface PitchCurveProps {
  samples: readonly VoicedSample[];
  /** Target level in semitones; drawn as a dashed flat line when set (tone 1 overlay). */
  targetLevel?: number | null;
  durationMs?: number;
  ariaLabel: string;
}

/**
 * Pitch curve drawn as an inline SVG: the learner's voiced samples as a solid
 * line, and optionally the flat tone 1 target as a dashed line. The two are
 * distinguished by line style and a text legend, never by colour alone.
 */
export function PitchCurve({
  samples,
  targetLevel = null,
  durationMs = VOICE_CONFIG.captureMs,
  ariaLabel,
}: PitchCurveProps) {
  const values = samples.map((sample) => sample.semitone);
  if (targetLevel !== null) values.push(targetLevel);
  const scale = curveScale(values, durationMs);
  const path = curvePath(samples, scale);
  const targetY = targetLevel === null ? null : semitoneToY(targetLevel, scale);

  return (
    <div className="pitch-curve">
      <svg
        className="pitch-curve-svg"
        viewBox={`0 0 ${CURVE_WIDTH} ${CURVE_HEIGHT}`}
        role="img"
        aria-label={ariaLabel}
      >
        {targetY === null ? null : (
          <line
            className="pitch-curve-target"
            x1={CURVE_PADDING}
            x2={CURVE_WIDTH - CURVE_PADDING}
            y1={targetY}
            y2={targetY}
          />
        )}
        {path ? <path className="pitch-curve-line" d={path} /> : null}
      </svg>
      {targetLevel === null ? null : (
        <p className="pitch-curve-legend">
          <span className="pitch-legend-item pitch-legend-you">Your voice</span>
          <span className="pitch-legend-item pitch-legend-target">Target: tone 1, flat</span>
        </p>
      )}
    </div>
  );
}
