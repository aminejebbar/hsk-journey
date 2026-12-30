export type TraceShape = "flat" | "rise" | "dip" | "fall";

export interface TracePoint {
  x: number;
  y: number;
}

export interface TraceResult {
  ok: boolean;
  /** Horizontal distance covered by the stroke. */
  spanX: number;
  /** Largest distance from the mean height (pixels in trace-pad coordinates). */
  deviation: number;
}

function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((total, value) => total + value, 0) / values.length;
}

/**
 * Judge a traced stroke against the expected tone shape. Pure geometry:
 * y grows downwards, so "rise" means the stroke ends higher on screen (smaller y).
 * Tracing is practice only: the result never blocks and is never scored.
 */
export function evaluateTrace(
  points: TracePoint[],
  shape: TraceShape,
  width = 300,
  height = 120,
): TraceResult {
  if (points.length < 2) return { ok: false, spanX: 0, deviation: Number.POSITIVE_INFINITY };

  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const spanX = Math.max(...xs) - Math.min(...xs);
  const meanY = mean(ys);
  const deviation = Math.max(...ys.map((y) => Math.abs(y - meanY)));

  if (spanX < width * 0.5) return { ok: false, spanX, deviation };
  if (shape === "flat") return { ok: deviation <= height * 0.18, spanX, deviation };

  const count = points.length;
  const quarter = Math.max(1, Math.floor(count / 4));
  const startY = mean(ys.slice(0, quarter));
  const endY = mean(ys.slice(count - quarter));

  if (shape === "rise") return { ok: endY <= startY - height * 0.2, spanX, deviation };
  if (shape === "fall") return { ok: endY >= startY + height * 0.2, spanX, deviation };

  const middleStart = Math.floor(count * 0.35);
  const middleEnd = Math.max(middleStart + 1, Math.ceil(count * 0.65));
  const middleY = mean(ys.slice(middleStart, middleEnd));
  return { ok: middleY >= mean([startY, endY]) + height * 0.15, spanX, deviation };
}
