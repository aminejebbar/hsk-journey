import { useState } from "react";
import { playAudio } from "../audio/player";
import { Tuantuan } from "../components/Tuantuan";
import {
  GAME_ROUNDS,
  LEVEL_TIPS,
  correctMessage,
  solvedCount,
  wrongMessage,
  type GameTone,
} from "./rounds";
import "../styles/game.css";

type Phase = "intro" | "play" | "done";

const TONE_LABELS: Record<GameTone, { name: string; pinyin: string }> = {
  1: { name: "Tone 1, high and flat", pinyin: "mā" },
  2: { name: "Tone 2, rising", pinyin: "má" },
};

/** Simple original contour shapes: flat line and rising line. */
function Contour({ tone }: { tone: GameTone }) {
  const d = tone === 1 ? "M 5 14 H 43" : "M 5 24 L 43 6";
  return (
    <svg className="game-contour" viewBox="0 0 48 30" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}

/**
 * "Flat or rising?" — one mechanic for about five minutes: hear mā or má in
 * one of two voices, tap the matching contour. Recognising the sound is the
 * action that wins: a right tap grows the bamboo and moves on. No score, no
 * blocking (a wrong tap only replays and hints; the learner taps again).
 */
export function ToneGame() {
  const total = GAME_ROUNDS.length;
  const [phase, setPhase] = useState<Phase>("intro");
  const [roundIndex, setRoundIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wrongChoice, setWrongChoice] = useState<GameTone | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const [audioFailed, setAudioFailed] = useState(false);

  const round = GAME_ROUNDS[Math.min(roundIndex, total - 1)]!;
  const done = solvedCount(roundIndex, solved, total);
  const percent = Math.round((done / total) * 100);

  function play(id: string) {
    setAudioFailed(false);
    playAudio(id, { onError: () => setAudioFailed(true) });
  }

  function start() {
    setPhase("play");
    setRoundIndex(0);
    setSolved(false);
    setWrongChoice(null);
    setTip(LEVEL_TIPS[GAME_ROUNDS[0]!.level]);
    play(GAME_ROUNDS[0]!.audio);
  }

  function choose(tone: GameTone) {
    if (solved) return;
    if (tone === round.tone) {
      setSolved(true);
      setWrongChoice(null);
      return;
    }
    setWrongChoice(tone);
    play(round.audio);
  }

  function next() {
    const nextIndex = roundIndex + 1;
    if (nextIndex >= total) {
      setPhase("done");
      return;
    }
    const nextRound = GAME_ROUNDS[nextIndex]!;
    setRoundIndex(nextIndex);
    setSolved(false);
    setWrongChoice(null);
    setTip(nextRound.level !== round.level ? LEVEL_TIPS[nextRound.level] : null);
    play(nextRound.audio);
  }

  return (
    <section className="game" aria-label="Tone game">
      <div className="game-head">
        <div className="game-tuantuan" data-mood={solved ? "happy" : wrongChoice ? "hint" : "calm"}>
          <Tuantuan />
        </div>
        <div className="game-head-text">
          <h2 className="game-title">Flat or rising?</h2>
          <p className="muted">Hear mā or má. Tap the shape you hear.</p>
        </div>
      </div>

      <div className="game-progress-wrap">
        <div
          className="game-progress"
          role="progressbar"
          aria-label="Game progress"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
        >
          <div className="game-progress-fill" style={{ width: `${percent}%` }} />
        </div>
        <p className="muted game-progress-text">
          {phase === "done"
            ? `${total} of ${total} sounds`
            : `Sound ${done + (phase === "play" && !solved ? 1 : 0)} of ${total}`}
        </p>
      </div>

      <div className="game-bamboo" aria-hidden="true">
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={index < done ? "bamboo-seg bamboo-seg-done" : "bamboo-seg"}
          />
        ))}
      </div>

      {phase === "intro" ? (
        <div className="card step-card game-card">
          <p className="step-text">
            One sound at a time. Tap the shape that matches what you hear.
          </p>
          <p className="muted">
            About 5 minutes · 12 sounds · two voices · no score. A wrong tap only plays the sound
            again.
          </p>
          <div className="button-row">
            <button type="button" className="button button-primary" onClick={start}>
              Start
            </button>
          </div>
        </div>
      ) : null}

      {phase === "play" ? (
        <div className="card step-card game-card">
          {tip ? <p className="game-tip">{tip}</p> : null}
          <div className="button-row">
            <button
              type="button"
              className="button"
              onClick={() => play(round.audio)}
              aria-label="Hear the sound again"
            >
              Hear it again
            </button>
          </div>
          {audioFailed ? (
            <p className="muted">Audio could not be played. Is the file downloaded?</p>
          ) : null}
          <div className="game-choices">
            {([1, 2] as const).map((tone) => {
              const isWrong = wrongChoice === tone;
              const isRight = solved && round.tone === tone;
              const classes = `button game-choice${isRight ? " game-choice-correct" : ""}${
                isWrong ? " game-choice-wrong" : ""
              }`;
              return (
                <button
                  key={tone}
                  type="button"
                  className={classes}
                  aria-label={TONE_LABELS[tone].name}
                  onClick={() => choose(tone)}
                  disabled={solved}
                >
                  <span className="game-choice-number">{tone}</span>
                  <Contour tone={tone} />
                  {round.showPinyin ? (
                    <span className="game-choice-pinyin">{TONE_LABELS[tone].pinyin}</span>
                  ) : null}
                  {isRight ? (
                    <span aria-hidden="true" className="game-choice-mark">
                      ✓
                    </span>
                  ) : null}
                  {isWrong ? (
                    <span aria-hidden="true" className="game-choice-mark">
                      ✗
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          <p
            role="status"
            className={`feedback${
              solved
                ? " feedback-success"
                : wrongChoice
                  ? " feedback-warning"
                  : " game-status-empty"
            }`}
          >
            {solved ? correctMessage(round.tone) : wrongChoice ? wrongMessage(round.tone) : " "}
          </p>
          {solved ? (
            <div className="button-row">
              <button type="button" className="button button-primary" onClick={next}>
                {roundIndex + 1 >= total ? "Finish" : "Next sound"}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {phase === "done" ? (
        <div className="card step-card game-card">
          <p className="step-text">You heard it: mā stays flat, má rises — in two voices.</p>
          <p className="muted">12 sounds, no score, just your ears. Play again any time.</p>
          <div className="button-row">
            <button type="button" className="button button-primary" onClick={start}>
              Play again
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
