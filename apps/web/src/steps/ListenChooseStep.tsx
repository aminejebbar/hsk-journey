import { useRef, useState } from "react";
import type { ListenChooseStep as ListenChooseData } from "@hsk-journey/shared";
import { playAudio } from "../audio/player";
import { appendEventSafe, makeReviewEvent, ratingForSpeakTry } from "../storage/events";
import { answerLabel, buildRounds, choiceView, feedbackFor, findItem } from "./listenChooseLogic";
import type { StepProps } from "./types";

interface Answer {
  chose: string;
  correct: boolean;
  message: string;
}

/**
 * Hear a prompt, pick a choice. Rounds come from a shuffled, balanced pool.
 * No score and no blocking: a wrong answer explains the difference, then plays
 * the correct sound followed by the chosen one, and Next always moves on.
 */
export function ListenChooseStep({ step, lesson, onDone }: StepProps<ListenChooseData>) {
  const [rounds] = useState(() => buildRounds(step.prompt_audio, step.rounds));
  const [roundIndex, setRoundIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [audioFailed, setAudioFailed] = useState(false);
  // Misses per prompt within this exercise, for the silent review rating.
  const missesRef = useRef<Record<string, number>>({});

  const total = rounds.length;
  const promptId = rounds[Math.min(roundIndex, Math.max(0, total - 1))];
  const colours = step.colours ?? "always";

  if (total === 0 || !promptId) {
    return (
      <div className="card step-card">
        <p className="step-text">This listening exercise has no sound yet.</p>
        <div className="button-row">
          <button type="button" className="button button-primary" onClick={() => onDone()}>
            Continue
          </button>
        </div>
      </div>
    );
  }

  const answered = answer !== null;
  const lastRound = roundIndex + 1 >= total;

  function playPrompt(id: string) {
    setAudioFailed(false);
    playAudio(id, { onError: () => setAudioFailed(true) });
  }

  function handleChoose(choiceId: string) {
    if (answer || !promptId) return;
    const result = feedbackFor(step, promptId, choiceId, answerLabel(step, lesson, promptId));
    setAnswer({ chose: choiceId, correct: result.correct, message: result.message });
    // Silent review event for the heard item: first-try right = good, right after
    // a miss = hard, wrong = again (never shown as a score, never blocks).
    if (findItem(lesson, promptId)) {
      const missesBefore = missesRef.current[promptId] ?? 0;
      appendEventSafe(
        makeReviewEvent(promptId, "listen", ratingForSpeakTry(result.correct, missesBefore)),
      );
      if (!result.correct) missesRef.current[promptId] = missesBefore + 1;
    }
    if (result.correct) {
      playPrompt(promptId);
    } else {
      // Play the correct sound, then the chosen one, so the difference is heard.
      setAudioFailed(false);
      playAudio(promptId, {
        onError: () => setAudioFailed(true),
        onEnded: () => playAudio(choiceId, { onError: () => setAudioFailed(true) }),
      });
    }
  }

  function handleNext() {
    if (lastRound) {
      onDone();
      return;
    }
    setRoundIndex((index) => index + 1);
    setAnswer(null);
    setAudioFailed(false);
  }

  return (
    <div className="card step-card listen-choose">
      <p className="step-text">{step.instruction ?? "Listen and choose."}</p>
      <p className="muted">
        Round {roundIndex + 1} of {total}
      </p>
      <div className="button-row">
        <button type="button" className="button listen-play" onClick={() => playPrompt(promptId)}>
          Play
        </button>
      </div>
      {audioFailed ? (
        <p className="muted">Audio could not be played. Is the file downloaded?</p>
      ) : null}
      <div className="choice-grid">
        {step.choices.map((choice) => {
          const item = findItem(lesson, choice.id);
          const view = choiceView(choice, item, colours, answered);
          const isAnswer = answered && promptId === choice.id;
          const isChosenWrong = answer !== null && answer.chose === choice.id && !answer.correct;
          const toneClass = view.tone ? ` pinyin-tone-${view.tone}` : "";
          return (
            <button
              key={choice.id}
              type="button"
              className={`button choice${toneClass}${isAnswer ? " choice-correct" : ""}${
                isChosenWrong ? " choice-wrong" : ""
              }`}
              onClick={() => handleChoose(choice.id)}
              disabled={answered}
            >
              {isAnswer ? (
                <span aria-hidden="true" className="choice-mark">
                  ✓
                </span>
              ) : null}
              {isChosenWrong ? (
                <span aria-hidden="true" className="choice-mark">
                  ✗
                </span>
              ) : null}
              <span className="choice-primary">{view.primary}</span>
              {view.secondary ? <span className="choice-secondary">{view.secondary}</span> : null}
            </button>
          );
        })}
      </div>
      {answer ? (
        <p
          role="status"
          className={answer.correct ? "feedback feedback-success" : "feedback feedback-warning"}
        >
          {answer.message}
        </p>
      ) : null}
      {answer ? (
        <div className="button-row">
          <button type="button" className="button button-primary" onClick={handleNext}>
            {lastRound ? "Finish" : "Next"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
