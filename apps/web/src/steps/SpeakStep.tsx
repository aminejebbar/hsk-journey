import { useEffect, useRef, useState } from "react";
import type { SpeakStep as SpeakStepData } from "@hsk-journey/shared";
import { VOICE_CONFIG } from "@hsk-journey/voice";
import { loadPitchRange } from "../audio/calibration";
import { MicrophoneError, recordPitch } from "../audio/capture";
import { analyzeTone1Recording } from "../audio/speakAnalysis";
import { appendEventSafe, makeReviewEvent, ratingForSpeakTry } from "../storage/events";
import type { StepProps } from "./types";

type Phase = "idle" | "recording" | "checking" | "passed" | "adjust" | "exhausted" | "mic_error";

/**
 * Speaking step. Two tries, then the story continues. "Not heard" is never a
 * mistake and does not use a try. "No mic" is always available and never blocks.
 * Only tone 1 is assessed (M1.4); other tones and modes any/burst accept any voice.
 */
export function SpeakStep({ step, lesson, onDone }: StepProps<SpeakStepData>) {
  const item = lesson.items.find((candidate) => candidate.id === step.item);
  const maxTries = step.max_tries;
  const [phase, setPhase] = useState<Phase>("idle");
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
  const finish = (passed: boolean, recordEvent = true) => {
    // "No mic" records nothing; a pass or a missed try becomes a silent review event.
    if (recordEvent) {
      appendEventSafe(makeReviewEvent(item.id, "speak", ratingForSpeakTry(passed, triesUsed)));
    }
    onDone({ effect: step.on_pass, passed });
  };

  async function handleSpeak() {
    if (busy) return;
    setPhase("recording");
    setMessage(null);
    try {
      const recording = await recordPitch(VOICE_CONFIG.captureMs);
      if (!mounted.current) return;
      setPhase("checking");

      if (!assessed) {
        setPhase("passed");
        setMessage("Heard you. The story goes on.");
        return;
      }

      const result = analyzeTone1Recording(
        recording.samples,
        recording.sampleRate,
        loadPitchRange(),
      );
      if (result.verdict === "pass") {
        setPhase("passed");
        setMessage("High and flat: that is tone 1.");
        return;
      }
      if (result.verdict === "not_heard") {
        setPhase("adjust");
        setMessage("I did not hear you. That is not a mistake: try again, or use No mic.");
        return;
      }
      const used = triesUsed + 1;
      setTriesUsed(used);
      if (used >= maxTries) {
        setPhase("exhausted");
        setMessage("No worries, the story continues.");
      } else {
        setPhase("adjust");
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
        <button type="button" className="button" onClick={() => finish(false, false)}>
          No mic
        </button>
      </div>
    </div>
  );
}
