import { useEffect, useRef, useState } from "react";
import type { SpeakStep as SpeakStepData } from "@hsk-journey/shared";
import { VOICE_CONFIG, type VoicedSample } from "@hsk-journey/voice";
import { loadPitchRange } from "../audio/calibration";
import { MicrophoneError, recordPitch } from "../audio/capture";
import { analyzeTone1Recording, recordingContour } from "../audio/speakAnalysis";
import { appendEventSafe, makeReviewEvent } from "../storage/events";
import { HanziReveal } from "../components/HanziReveal";
import { PitchCurve } from "./PitchCurve";
import { tone1TargetLevel } from "./pitchCurveMath";
import {
  attemptForVerdict,
  decideSpeakOutcome,
  shouldShowNoMic,
  speakFeedbackMessage,
  type SpeakAttempt,
  type SpeakPhase,
  type SpeakVerdict,
} from "./speakFlow";
import { clearSpeakAttempt, loadSpeakAttempt, saveSpeakAttempt } from "./speakAttempt";
import type { StepProps } from "./types";

/**
 * Speaking step. Two tries, then the story continues. "Not heard" is never a
 * mistake and does not use a try. "No mic" is available while the step is
 * unresolved and never blocks; once passed or out of tries, only Continue is
 * offered. The review event is recorded as soon as the verdict is given, and
 * the attempt is persisted at the same time so a reload cannot refund a try or
 * record the event twice.
 * Only tone 1 is assessed (M1.4); other tones and modes any/burst accept any voice.
 */
export function SpeakStep({
  step,
  lesson,
  stepKey = "",
  onDone,
  onSignal,
}: StepProps<SpeakStepData>) {
  const item = lesson.items.find((candidate) => candidate.id === step.item);
  const maxTries = step.max_tries;
  const [restored] = useState<SpeakAttempt | null>(() => loadSpeakAttempt(stepKey));
  const [phase, setPhase] = useState<SpeakPhase>(restored?.phase ?? "idle");
  const [triesUsed, setTriesUsed] = useState(restored?.triesUsed ?? 0);
  const [message, setMessage] = useState<string | null>(restored?.message ?? null);
  /** Learner contour and flat target of the last missed try, shown as an overlay. */
  const [overlay, setOverlay] = useState<{
    samples: VoicedSample[];
    targetLevel: number | null;
  } | null>(null);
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
    // The step is done: forget the attempt so a later visit starts fresh.
    clearSpeakAttempt();
    onDone({ effect: step.on_pass, passed });
  }

  async function handleSpeak() {
    if (busy) return;
    setPhase("recording");
    setMessage(null);
    setOverlay(null);
    try {
      const recording = await recordPitch(VOICE_CONFIG.captureMs);
      if (!mounted.current) return;
      setPhase("checking");

      const range = loadPitchRange();
      const contour = recordingContour(recording.samples, recording.sampleRate);
      const verdict: SpeakVerdict = assessed
        ? analyzeTone1Recording(recording.samples, recording.sampleRate, range).verdict
        : "pass";
      const decision = decideSpeakOutcome(verdict, triesUsed, maxTries);
      const nextMessage = speakFeedbackMessage(verdict, decision, hint, assessed);
      // Off target: overlay the learner's curve with the flat tone 1 target (script 1.3).
      if (verdict === "adjust" && contour.length > 0) {
        setOverlay({ samples: contour, targetLevel: tone1TargetLevel(range, contour) });
      }
      // Persist the attempt at verdict time: a reload before Continue restores
      // these tries and this verdict instead of offering a new attempt.
      const attempt = attemptForVerdict(stepKey, verdict, decision, nextMessage);
      if (attempt) saveSpeakAttempt(attempt);
      setTriesUsed(decision.triesUsed);
      // Record the review event at verdict time so a reload before Continue cannot lose it.
      if (decision.rating) {
        appendEventSafe(makeReviewEvent(itemId, "speak", decision.rating));
      }
      // Backdrop reaction at verdict time: pass beeps and opens, a miss nudges, exhaustion opens anyway.
      if (decision.signal) onSignal?.(decision.signal);
      setPhase(decision.phase);
      setMessage(nextMessage);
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
      {step.instruction ? (
        <p className="step-text">{step.instruction}</p>
      ) : (
        <p className="muted">Say it out loud</p>
      )}
      {item.hanzi ? (
        <HanziReveal item={item} className="speak-reveal" />
      ) : (
        <p className={`pinyin pinyin-tone-${tone}`}>{item.pinyin}</p>
      )}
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

      {overlay ? (
        <PitchCurve
          samples={overlay.samples}
          targetLevel={overlay.targetLevel}
          ariaLabel="Your pitch curve overlaid with the flat tone 1 target"
        />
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
