import { useEffect, useRef, useState } from "react";
import type { SpeakStep as SpeakStepData } from "@hsk-journey/shared";
import { VOICE_CONFIG } from "@hsk-journey/voice";
import { loadPitchRange } from "../audio/calibration";
import { MicrophoneError, recordPitch } from "../audio/capture";
import { analyzeTone1Recording } from "../audio/speakAnalysis";
import { appendEventSafe, makeReviewEvent } from "../storage/events";
import {
  decideSpeakOutcome,
  shouldShowNoMic,
  type SpeakPhase,
  type SpeakVerdict,
} from "./speakFlow";
import type { StepProps } from "./types";

/**
 * Speaking step. Two tries, then the story continues. "Not heard" is never a
 * mistake and does not use a try. "No mic" is available while the step is
 * unresolved and never blocks; once passed or out of tries, only Continue is
 * offered. The review event is recorded as soon as the verdict is given.
 * Only tone 1 is assessed (M1.4); other tones and modes any/burst accept any voice.
 */
export function SpeakStep({ step, lesson, onDone, onSignal }: StepProps<SpeakStepData>) {
  const item = lesson.items.find((candidate) => candidate.id === step.item);
  const maxTries = step.max_tries;
  const [phase, setPhase] = useState<SpeakPhase>("idle");
  const [triesUsed, setTriesUsed] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  if (!item) {
    return (
      <div className="card step-card">
        <p className="step-text">This speaking item ({step.item}) is missing from the lesson.</p>
        <div className="button-row">
          <button
            type="button"
            className="button button-primary"
            onClick={() => onDone({ effect: step.on_pass })}
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  const tone = item.tone ?? 5;
  const assessed = step.mode === "tone" && item.tone === 1;
  const triesLeft = Math.max(0, maxTries - triesUsed);
  const busy = phase === "recording" || phase === "checking";
  const hint = step.hint ?? "Try again.";
  const itemId = item.id;

  function finish(passed: boolean) {
    onDone({ effect: step.on_pass, passed });
  }

  async function handleSpeak() {
    if (busy) return;
    setPhase("recording");
    setMessage(null);
    try {
      const recording = await recordPitch(VOICE_CONFIG.captureMs);
      if (!mounted.current) return;
      setPhase("checking");

      const verdict: SpeakVerdict = assessed
        ? analyzeTone1Recording(recording.samples, recording.sampleRate, loadPitchRange()).verdict
        : "pass";
      const decision = decideSpeakOutcome(verdict, triesUsed, maxTries);
      setTriesUsed(decision.triesUsed);
      // Record the review event at verdict time so a reload before Continue cannot lose it.
      if (decision.rating) {
        appendEventSafe(makeReviewEvent(itemId, "speak", decision.rating));
      }
      // Backdrop reaction at verdict time: pass beeps and opens, a miss nudges, exhaustion opens anyway.
      if (decision.signal) onSignal?.(decision.signal);
      setPhase(decision.phase);

      if (decision.phase === "passed") {
        setMessage(assessed ? "High and flat: that is tone 1." : "Heard you. The story goes on.");
      } else if (decision.phase === "exhausted") {
        setMessage("No worries, the story continues.");
      } else if (verdict === "not_heard") {
        setMessage("I did not hear you. That is not a mistake: try again, or use No mic.");
      } else {
        setMessage(hint);
      }
    } catch (error) {
      if (!mounted.current) return;
      setPhase("mic_error");
      setMessage(
        error instanceof MicrophoneError
          ? error.message
          : "The microphone did not work. Use No mic to continue.",
      );
    }
  }

  return (
    <div className="card step-card">
      <p className="muted">Say it out loud</p>
      <p className={`pinyin pinyin-tone-${tone}`}>{item.pinyin}</p>
      {step.hint ? <p className="muted">{step.hint}</p> : null}
      <p className="muted">
        Tries left: {triesLeft} of {maxTries}
      </p>

      {phase === "recording" ? <p role="status">Listening…</p> : null}
      {phase === "checking" ? <p role="status">Checking your tone…</p> : null}
      {message ? (
        <p
          role="status"
          className={
            phase === "passed"
              ? "feedback feedback-success"
              : phase === "adjust"
                ? "feedback feedback-warning"
                : "feedback"
          }
        >
          {message}
        </p>
      ) : null}

      <div className="button-row">
        {phase === "passed" ? (
          <button type="button" className="button button-primary" onClick={() => finish(true)}>
            Continue
          </button>
        ) : phase === "exhausted" ? (
          <button type="button" className="button button-primary" onClick={() => finish(false)}>
            Continue
          </button>
        ) : (
          <button
            type="button"
            className="button button-primary"
            onClick={() => void handleSpeak()}
            disabled={busy}
          >
            {triesUsed > 0 || phase === "mic_error" ? "Try again" : "Say it"}
          </button>
        )}
        {shouldShowNoMic(phase) ? (
          <button type="button" className="button" onClick={() => finish(false)}>
            No mic
          </button>
        ) : null}
      </div>
    </div>
  );
}
