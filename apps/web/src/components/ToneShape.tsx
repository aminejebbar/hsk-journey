/** Simple original contour shapes for the four tones; never colour alone. */
const TONE_PATHS: Record<number, string> = {
  1: "M 4 9 H 44",
  2: "M 4 21 L 44 8",
  3: "M 4 12 Q 24 33 44 12",
  4: "M 4 8 L 44 21",
};

export function toneShapePath(tone: number): string {
  return TONE_PATHS[tone] ?? TONE_PATHS[1]!;
}

export function ToneShape({ tone }: { tone: number }) {
  return (
    <svg className="tone-shape" viewBox="0 0 48 28" aria-hidden="true" focusable="false">
      <path d={toneShapePath(tone)} />
    </svg>
  );
}
