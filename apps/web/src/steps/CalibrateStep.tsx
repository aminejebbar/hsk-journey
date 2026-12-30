import { useEffect, useRef, useState } from "react";
import type { CalibrateStep as CalibrateStepData } from "@hsk-journey/shared";
import {
  calibrateRange,
  combineVoicedSamples,
  extractPitchFrames,
  VOICE_CONFIG,
  voicedSamples,
  type VoicedSample,
} from "@hsk-journey/voice";
import { completeCalibration, skipCalibration } from "../audio/calibration";
import { MicrophoneError, recordPitch } from "../audio/capture";
import { PitchCurve } from "./PitchCurve";
import type { StepProps } from "./types";

const DEFAULT_PROMPTS = ["Say aaa normally", "then a bit higher", "then a bit lower"];

type Status = "idle" | "recording" | "error" | "done";

export interface CalibrateStepActionsProps {
  status: Status;
  takeIndex: number;
  recording: boolean;
  onTake: () => void;
  onSkip: () => void;
  onContinue: () => void;
}

/**
 * Action buttons of the calibration step. Skip is only offered while the
 * calibration is unresolved: once a take sequence has succeeded, only Continue
 * is shown, so a stray click on Skip cannot wipe the saved range.
 */
export function CalibrateStepActions({
  status,
  takeIndex,
  recording,
  onTake,
  onSkip,
  onContinue,
}: CalibrateStepActionsProps) {
  if (status === "done") {
    return (
      <div className="button-row">
        <button type="button" className="button button-primary" onClick={onContinue}>
          Continue
        </button>
      </div>
    );
  }
  return (
    <div className="button-row">
      <button type="button" className="button button-primary" onClick={onTake} disabled={recording}>
        {status === "error" ? "Try again" : takeIndex === 0 ? "Start calibration" : "Record"}
      </button>
      <button type="button" className="button" onClick={onSkip}>
        Skip
      </button>
    </div>
  );
}

/**
 * Records the comfortable pitch range in one short take per prompt (normally
 * three: normal, higher, lower). The privacy sentence is shown before the
 * permission prompt. A silent or failed take can be retried and never blocks.
 * Skip is always available and leaves the contour-only check (no range saved).
 */
export function CalibrateStep({ step, onDone }: StepProps<CalibrateStepData>) {
  const prompts = step.prompts.length > 0 ? step.prompts : DEFAULT_PROMPTS;
  const [takeIndex, setTakeIndex] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [liveSamples, setLiveSamples] = useState<VoicedSample[]>([]);
  const collectedRef = useRef<VoicedSample[]>([]);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const recording = status === "recording";
  const safeIndex = Math.min(takeIndex, prompts.length - 1);
  const currentPrompt = prompts[safeIndex] ?? "";

  async function handleTake() {
    if (recording || status === "done") return;
    setStatus("recording");
    setMessage(null);
    setLiveSamples([]);
    try {
      const take = await recordPitch(VOICE_CONFIG.captureMs, {
        onProgress: (samples) => {
          if (mounted.current) setLiveSamples(samples);
        },
      });
      if (!mounted.current) return;
      const frames = extractPitchFrames(take.samples, take.sampleRate);
      const voiced = voicedSamples(frames);
      if (voiced.length < VOICE_CONFIG.minVoicedFrames) {
        // Silent or too short: keep the same prompt and let the player retry or skip.
        setStatus("error");
        setMessage("I could not hear enough voice. Try again, or skip.");
        return;
      }
      const collected = combineVoicedSamples([collectedRef.current, voiced]);
      collectedRef.current = collected;
      const next = takeIndex + 1;
      if (next < prompts.length) {
        setTakeIndex(next);
        setStatus("idle");
        return;
      }
      const range = calibrateRange(collected);
      if (!range) {
        collectedRef.current = [];
        setTakeIndex(0);
        setStatus("error");
        setMessage("I could not hear enough voice. Try again, or skip.");
        return;
      }
      completeCalibration(range);
      setStatus("done");
      setMessage("Saved your comfortable range.");
    } catch (error) {
      if (!mounted.current) return;
      setStatus("error");
      setMessage(error instanceof MicrophoneError ? error.message : "The microphone did not work.");
    }
  }

  function handleSkip() {
    // Skipped calibration is remembered: contour-only checks, no range, never asked again.
    skipCalibration();
    onDone();
  }

  return (
    <div className="card step-card">
      <p className="step-text">Your voice</p>
      <ol style={{ margin: 0, paddingLeft: "var(--space-5)" }}>
        {prompts.map((prompt, index) => (
          <li
            key={prompt}
            aria-current={status !== "done" && index === safeIndex ? "step" : undefined}
          >
            {prompt}
          </li>
        ))}
      </ol>
      <p className="muted">Your voice is analysed on your device and never sent.</p>
      {status === "done" ? null : (
        <p className="muted" role="status">
          Take {safeIndex + 1} of {prompts.length}: {currentPrompt}
        </p>
      )}
      {recording ? <p role="status">Listening…</p> : null}
      {status !== "done" && (recording || liveSamples.length > 0) ? (
        <PitchCurve samples={liveSamples} ariaLabel="Live pitch curve of your voice" />
      ) : null}
      {message ? (
        <p role="status" className="feedback">
          {message}
        </p>
      ) : null}
      <CalibrateStepActions
        status={status}
        takeIndex={takeIndex}
        recording={recording}
        onTake={() => void handleTake()}
        onSkip={handleSkip}
        onContinue={() => onDone()}
      />
    </div>
  );
}
