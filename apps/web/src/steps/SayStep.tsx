import { useState } from "react";
import type { SayStep as SayStepData } from "@hsk-journey/shared";
import { playAudio } from "../audio/player";
import { Tuantuan } from "../components/Tuantuan";
import type { StepProps } from "./types";

const SPEAKER_NAMES: Record<string, string> = {
  tuantuan: "Tuántuan",
};

/** Companion or character line. Audio plays only after a tap; Continue always moves on. */
export function SayStep({ step, onDone }: StepProps<SayStepData>) {
  const [playCount, setPlayCount] = useState(0);
  const [audioFailed, setAudioFailed] = useState(false);
  const speaker = SPEAKER_NAMES[step.speaker] ?? step.speaker;
  const audioId = step.audio;
  const showsTuantuan = step.speaker === "tuantuan";

  const body = (
    <>
      <p className="speaker">{speaker}</p>
      <p className="step-text">{step.text}</p>
      {audioFailed ? (
        <p className="muted">Audio could not be played. Is the file downloaded?</p>
      ) : null}
      <div className="button-row">
        {audioId ? (
          <button
            type="button"
            className="button"
            onClick={() => {
              setAudioFailed(false);
              playAudio(audioId, { onError: () => setAudioFailed(true) });
              setPlayCount((count) => count + 1);
            }}
          >
            {playCount > 0 ? "Play again" : "Play"}
          </button>
        ) : null}
        <button type="button" className="button button-primary" onClick={() => onDone()}>
          {step.continue_label ?? "Continue"}
        </button>
      </div>
    </>
  );

  if (!showsTuantuan) {
    return <div className="card step-card">{body}</div>;
  }

  return (
    <div className="card step-card say-tuantuan">
      <div className="say-tuantuan-figure">
        <Tuantuan />
      </div>
      <div className="say-tuantuan-body">{body}</div>
    </div>
  );
}
