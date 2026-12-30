import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { TraceStep as TraceStepData } from "@hsk-journey/shared";
import { playAudio } from "../audio/player";
import { evaluateTrace, type TracePoint } from "./traceMath";
import type { StepProps } from "./types";

const VIEW_WIDTH = 300;
const VIEW_HEIGHT = 120;

function guidePath(shape: TraceStepData["shape"]): string {
  switch (shape) {
    case "flat":
      return `M 24 ${VIEW_HEIGHT / 2} H ${VIEW_WIDTH - 24}`;
    case "rise":
      return `M 24 ${VIEW_HEIGHT * 0.72} L ${VIEW_WIDTH - 24} ${VIEW_HEIGHT * 0.28}`;
    case "dip":
      return `M 24 ${VIEW_HEIGHT * 0.32} Q ${VIEW_WIDTH / 2} ${VIEW_HEIGHT * 1.05} ${VIEW_WIDTH - 24} ${VIEW_HEIGHT * 0.32}`;
    case "fall":
      return `M 24 ${VIEW_HEIGHT * 0.28} L ${VIEW_WIDTH - 24} ${VIEW_HEIGHT * 0.72}`;
  }
}

/** Draw the tone shape with mouse, finger or stylus while listening. Never blocks. */
export function TraceStep({ step, lesson, onDone }: StepProps<TraceStepData>) {
  const pointsRef = useRef<TracePoint[]>([]);
  const [path, setPath] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  function toPoint(event: ReactPointerEvent<SVGSVGElement>): TracePoint {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
    };
  }

  function handleDown(event: ReactPointerEvent<SVGSVGElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    const first = toPoint(event);
    pointsRef.current = [first];
    setPath(`M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`);
    setFeedback(null);
  }

  function handleMove(event: ReactPointerEvent<SVGSVGElement>) {
    if (pointsRef.current.length === 0 || event.buttons === 0) return;
    const point = toPoint(event);
    pointsRef.current.push(point);
    setPath((previous) => `${previous} L ${point.x.toFixed(1)} ${point.y.toFixed(1)}`);
  }

  function handleUp() {
    const points = pointsRef.current;
    if (points.length === 0) return;
    pointsRef.current = [];
    const result = evaluateTrace(points, step.shape, VIEW_WIDTH, VIEW_HEIGHT);
    setFeedback(
      result.ok
        ? { ok: true, text: step.feedback?.right ?? "Nice and steady." }
        : {
            ok: false,
            text: step.feedback?.wrong ?? step.tip ?? "Try again, following the dashed line.",
          },
    );
  }

  return (
    <div className="card step-card">
      <p className="step-text">{step.instruction ?? "Trace the line while the sound plays."}</p>
      <div className="button-row">
        {step.audio.map((audioId) => {
          const item = lesson.items.find(
            (candidate) => candidate.id === audioId || candidate.audio === audioId,
          );
          const tone = item?.tone ?? 5;
          return (
            <button
              key={audioId}
              type="button"
              className={`button pinyin pinyin-tone-${tone}`}
              style={{ fontSize: "var(--font-size-lg)" }}
              onClick={() => playAudio(audioId)}
            >
              {item?.pinyin ?? audioId}
            </button>
          );
        })}
      </div>
      <svg
        className="trace-pad"
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        role="img"
        aria-label="Trace pad: draw along the dashed line"
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
      >
        <path className="trace-guide" d={guidePath(step.shape)} />
        {path ? <path className="trace-line" d={path} /> : null}
      </svg>
      {step.tip ? <p className="muted">{step.tip}</p> : null}
      {feedback ? (
        <p className={feedback.ok ? "feedback feedback-success" : "feedback feedback-warning"}>
          {feedback.text}
        </p>
      ) : null}
      <div className="button-row">
        <button type="button" className="button button-primary" onClick={() => onDone()}>
          Continue
        </button>
      </div>
    </div>
  );
}
