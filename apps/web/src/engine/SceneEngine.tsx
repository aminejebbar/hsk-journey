import { useCallback, useEffect, useMemo, useState } from "react";
import type { Lesson } from "@hsk-journey/shared";
import { playBeep } from "../audio/beep";
import { isCalibrationResolved, resetCalibration } from "../audio/calibration";
import { ProgressBar } from "../components/ProgressBar";
import { StepView, type StepOutcome } from "../steps/StepView";
import { clearSpeakAttempt } from "../steps/speakAttempt";
import type { StepSignal } from "../steps/types";
import { appendEventSafe, makeProgressEvent } from "../storage/events";
import { applyCalibrationGate } from "./calibrationGate";
import { lessonProgress } from "./lessonProgress";
import {
  gateReducer,
  GATE_TIMING,
  isAnimationRunning,
  phaseDuration,
  type GatePhase,
} from "./gateAnimation";
import { SceneBackdrop } from "./SceneBackdrop";
import { clearCursor, firstCursor, loadCursor, saveCursor, type Cursor } from "./progress";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

export interface SceneEngineProps {
  lesson: Lesson;
}

/**
 * Data-driven scene engine: reads scenes and steps from the lesson JSON and
 * renders one step at a time. It knows nothing about specific step types; the
 * step registry in StepView maps each type to a component.
 *
 * Calibration (scene 1.2) is shown only on first start: once completed or
 * skipped, applyCalibrationGate skips it, including after "Restart lesson".
 */
export function SceneEngine({ lesson }: SceneEngineProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [cursor, setCursor] = useState<Cursor>(() =>
    applyCalibrationGate(lesson, loadCursor(lesson), isCalibrationResolved()),
  );
  const [effect, setEffect] = useState<string | null>(() => cursor.effect ?? null);
  const [gatePhase, setGatePhase] = useState<GatePhase>(() =>
    cursor.effect ? "departed" : "arriving",
  );

  const calibrationResolved = isCalibrationResolved();
  const effectiveCursor = useMemo(
    () => applyCalibrationGate(lesson, cursor, calibrationResolved),
    [lesson, cursor, calibrationResolved],
  );
  const progress = lessonProgress(lesson, effectiveCursor, calibrationResolved);

  useEffect(() => {
    saveCursor(effectiveCursor);
  }, [effectiveCursor]);

  // Gate animation timers. With prefers-reduced-motion durations are 0 and states jump to their end.
  useEffect(() => {
    if (gatePhase === "arriving") {
      const id = window.setTimeout(
        () => setGatePhase((current) => gateReducer(current, { type: "arrived" })),
        phaseDuration(GATE_TIMING.arrivalMs, reducedMotion),
      );
      return () => window.clearTimeout(id);
    }
    if (gatePhase === "not_yet") {
      const id = window.setTimeout(
        () => setGatePhase((current) => gateReducer(current, { type: "not_yet_done" })),
        phaseDuration(GATE_TIMING.notYetMs, reducedMotion),
      );
      return () => window.clearTimeout(id);
    }
    if (gatePhase === "opening") {
      const id = window.setTimeout(
        () => setGatePhase((current) => gateReducer(current, { type: "opened" })),
        phaseDuration(GATE_TIMING.openingMs, reducedMotion),
      );
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [gatePhase, reducedMotion]);

  const scene =
    lesson.scenes.find((candidate) => candidate.id === effectiveCursor.sceneId) ?? lesson.scenes[0];
  if (!scene) throw new Error(`Lesson ${lesson.lesson_id} has no scenes`);

  const stepCount = scene.steps.length;
  const step =
    effectiveCursor.stepIndex < stepCount ? scene.steps[effectiveCursor.stepIndex] : undefined;
  const sceneFinished = step === undefined;
  const waitingForGate = sceneFinished && isAnimationRunning(gatePhase);

  const handleSignal = useCallback((signal: StepSignal) => {
    if (signal === "pass") {
      playBeep();
      setGatePhase((current) => gateReducer(current, { type: "open" }));
    } else if (signal === "open_anyway") {
      setGatePhase((current) => gateReducer(current, { type: "open" }));
    } else {
      setGatePhase((current) => gateReducer(current, { type: "miss" }));
    }
  }, []);

  const handleDone = useCallback(
    (outcome: StepOutcome = {}) => {
      if (outcome.effect) {
        setEffect(outcome.effect);
        setGatePhase((current) => gateReducer(current, { type: "open" }));
      }
      const nextIndex = effectiveCursor.stepIndex + 1;
      if (nextIndex < scene.steps.length) {
        setCursor({ ...effectiveCursor, stepIndex: nextIndex });
        return;
      }
      const nextScene = scene.next
        ? lesson.scenes.find((candidate) => candidate.id === scene.next)
        : undefined;
      if (nextScene) {
        const gated = applyCalibrationGate(
          lesson,
          { lessonId: lesson.lesson_id, sceneId: nextScene.id, stepIndex: 0 },
          isCalibrationResolved(),
        );
        setEffect(null);
        setGatePhase("arriving");
        setCursor(gated);
        return;
      }
      if (effectiveCursor.stepIndex < scene.steps.length) {
        appendEventSafe(makeProgressEvent(lesson.lesson_id, scene.id));
      }
      setCursor({
        ...effectiveCursor,
        stepIndex: scene.steps.length,
        effect: outcome.effect ?? effectiveCursor.effect ?? null,
      });
    },
    [effectiveCursor, lesson, scene],
  );

  /**
   * Restart the lesson from the first scene. Calibration state and the saved
   * range are kept: when calibration is already resolved the gate skips 1.2.
   */
  const restartLesson = useCallback(() => {
    clearCursor();
    clearSpeakAttempt();
    setEffect(null);
    setGatePhase("arriving");
    setCursor(applyCalibrationGate(lesson, firstCursor(lesson), isCalibrationResolved()));
  }, [lesson]);

  /** Dev-only helper (import.meta.env.DEV): forget calibration and start again at scene 1.2. */
  const handleResetCalibration = useCallback(() => {
    resetCalibration();
    clearCursor();
    clearSpeakAttempt();
    setEffect(null);
    setGatePhase("arriving");
    setCursor(firstCursor(lesson));
  }, [lesson]);

  return (
    <section className="scene" data-scene={scene.id} data-background={scene.background}>
      <SceneBackdrop background={scene.background} phase={gatePhase} />
      <div className="scene-content">
        <div className="lesson-progress">
          <ProgressBar label="Lesson progress" value={progress.current} max={progress.total} />
          <p className="muted">
            Step {progress.current} of {progress.total}
          </p>
        </div>
        <div className="scene-header">
          <p className="scene-label">Scene {scene.id}</p>
          <div className="button-row">
            {import.meta.env.DEV ? (
              <button
                type="button"
                className="button button-small"
                onClick={handleResetCalibration}
              >
                Reset calibration
              </button>
            ) : null}
            <button type="button" className="button button-small" onClick={restartLesson}>
              Restart lesson
            </button>
          </div>
        </div>
        {step ? (
          <StepView
            key={`${scene.id}:${effectiveCursor.stepIndex}`}
            step={step}
            lesson={lesson}
            stepKey={`${lesson.lesson_id}:${scene.id}:${effectiveCursor.stepIndex}`}
            onDone={handleDone}
            onSignal={handleSignal}
          />
        ) : waitingForGate ? (
          <div className="card step-card">
            <p role="status" className="muted">
              The barrier is opening…
            </p>
          </div>
        ) : (
          <div className="card step-card">
            <h2 className="step-title">{sceneFinished ? `Scene ${scene.id} complete` : ""}</h2>
            <p>
              {effect === "open_gate"
                ? "The security gate opens. Next stop: tone 2."
                : "You reached the end of this scene."}
            </p>
            <div className="button-row">
              <button type="button" className="button" onClick={restartLesson}>
                Restart lesson
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
