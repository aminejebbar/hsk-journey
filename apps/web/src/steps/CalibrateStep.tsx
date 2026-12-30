import { useEffect, useRef, useState } from "react";
import type { CalibrateStep as CalibrateStepData } from "@hsk-journey/shared";
import {
  calibrateRange,
  extractPitchFrames,
  VOICE_CONFIG,
  voicedSamples,
} from "@hsk-journey/voice";
import { savePitchRange } from "../audio/calibration";
import { MicrophoneError, recordPitch } from "../audio/capture";
import type { StepProps } from "./types";

const DEFAULT_PROMPTS = ["Say aaa normally, then a bit higher, then a bit lower."];

/**
 * Records the comfortable pitch range once. Privacy sentence is shown before the
 * permission prompt. Skipping (No mic) is always possible.
 */
export function CalibrateStep({ step, onDone }: StepProps<CalibrateStepData>) {
  const prompts = step.prompts.length > 0 ? step.prompts : DEFAULT_PROMPTS;
  const [status, setStatus] = useState<"idle" | "recording" | "done" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  async function handleCalibrate() {
    if (status === "recording") return;
    setStatus("recording");
    setMessage(null);
    try {
      const recording = await recordPitch(VOICE_CONFIG.captureMs);
      if (!mounted.current) return;
      const frames = extractPitchFrames(recording.samples, recording.sampleRate);
      const range = calibrateRange(voicedSamples(frames));
      if (!range) {
        setStatus("error");
        setMessage("I could not hear enough voice. Try again, or skip.");
        return;
      }
      savePitchRange(range);
      setStatus("done");
      setMessage("Saved your comfortable range.");
    } catch (error) {
      if (!mounted.current) return;
      setStatus("error");
      setMessage(error instanceof MicrophoneError ? error.message : "The microphone did not work.");
    }
  }

  return (
    <div className="card step-card">
      <p className="step-text">Your voice</p>
      <ul style={{ margin: 0, paddingLeft: "var(--space-5)" }}>
        {prompts.map((prompt) => (
          <li key={prompt}>{prompt}</li>
        ))}
      </ul>
      <p className="muted">Your voice is analysed on your device and never sent.</p>
      {status === "recording" ? <p role="status">Listening…</p> : null}
      {message ? (
        <p role="status" className="feedback">
          {message}
        </p>
      ) : null}
      <div className="button-row">
        {status === "done" ? (
          <button type="button" className="button button-primary" onClick={() => onDone()}>
            Continue
          </button>
        ) : (
          <button
            type="button"
            className="button button-primary"
            onClick={() => void handleCalibrate()}
            disabled={status === "recording"}
          >
            {status === "error" ? "Try again" : "Start calibration"}
          </button>
        )}
        <button type="button" className="button" onClick={() => onDone()}>
          Skip
        </button>
      </div>
    </div>
  );
}
