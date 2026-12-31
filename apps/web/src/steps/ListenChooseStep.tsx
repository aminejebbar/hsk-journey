import { useRef, useState } from "react";
import type { ListenChooseStep as ListenChooseData } from "@hsk-journey/shared";
import { playAudio } from "../audio/player";
import { ProgressBar } from "../components/ProgressBar";
import { ToneShape } from "../components/ToneShape";
import { appendEventSafe, makeReviewEvent, ratingForSpeakTry } from "../storage/events";
import {
  answerLabel,
  buildRounds,
  choiceView,
  feedbackFor,
  findItem,
  replayPlan,
} from "./listenChooseLogic";
import {
  clearListenProgress,
  loadListenProgress,
  saveListenProgress,
  type ListenAnswer,
} from "./listenProgress";
import type { StepProps } from "./types";

/**
 * Hear a prompt, pick a choice. Rounds come from a shuffled, balanced pool and
 * resume after a reload (the same round is not recorded twice). Choices stay
 * disabled until Play has been pressed. No score and no blocking: a wrong
 * answer explains the difference, then plays the correct sound followed by the
 * chosen one; a correct answer never replays the sound. Next always moves on.
 */
export function ListenChooseStep({
  step,
  lesson,
  stepKey = "",
  onDone,
}: StepProps<ListenChooseData>) {
  const [initial] = useState(() => {
    const saved = loadListenProgress(stepKey);
    if (saved) return saved;
    return {
      rounds: buildRounds(step.prompt_audio, step.rounds),
      roundIndex: 0,
      answer: null,
      misses: {},
    };
  });
  const rounds = initial.rounds;
  const [roundIndex, setRoundIndex] = useState(initial.roundIndex);
  const [answer, setAnswer] = useState<ListenAnswer | null>(initial.answer);
  const [audioFailed, setAudioFailed] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(initial.answer !== null);
  // Misses per prompt within this exercise, for the silent review rating.
  const missesRef = useRef<Record<string, number>>(initial.misses);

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
    setHasPlayed(true);
    playAudio(id, { onError: () => setAudioFailed(true) });
  }

  function handleChoose(choiceId: string) {
    if (answer || !promptId || !hasPlayed) return;
    const result = feedbackFor(step, promptId, choiceId, answerLabel(step, lesson, promptId));
    const nextAnswer: ListenAnswer = {
      chose: choiceId,
      correct: result.correct,
      message: result.message,
    };
    setAnswer(nextAnswer);
    // Silent review event for the heard item: first-try right = good, right after
    // a miss = hard, wrong = again (never shown as a score, never blocks).
    const nextMisses = { ...missesRef.current };
    if (findItem(lesson, promptId)) {
      const missesBefore = nextMisses[promptId] ?? 0;
      appendEventSafe(
        makeReviewEvent(promptId, "listen", ratingForSpeakTry(result.correct, missesBefore)),
      );
      if (!result.correct) nextMisses[promptId] = missesBefore + 1;
    }
    missesRef.current = nextMisses;
    saveListenProgress(stepKey, {
      rounds,
      roundIndex,
      answer: nextAnswer,
      misses: nextMisses,
    });
    // No replay after a correct answer; after a wrong one play correct then chosen.
    const plan = replayPlan(result.correct, promptId, choiceId);
    if (plan.length > 0) {
      setAudioFailed(false);
      const playNext = (index: number) => {
        const id = plan[index];
        if (!id) return;
        playAudio(id, {
          onError: () => setAudioFailed(true),
          onEnded: () => playNext(index + 1),
        });
      };
      playNext(0);
    }
  }

  function handleNext() {
    if (lastRound) {
      clearListenProgress(stepKey);
      onDone();
      return;
    }
    const nextIndex = roundIndex + 1;
    setRoundIndex(nextIndex);
    setAnswer(null);
    setAudioFailed(false);
    setHasPlayed(false);
    saveListenProgress(stepKey, {
      rounds,
      roundIndex: nextIndex,
      answer: null,
      misses: missesRef.current,
    });
  }

  return (
    <div className="card step-card listen-choose">
      <p className="step-text">{step.instruction ?? "Listen and choose."}</p>
      <div className="exercise-progress">
        <ProgressBar label="Exercise progress" value={roundIndex + 1} max={total} />
        <p className="muted">
          Round {roundIndex + 1} of {total}
        </p>
      </div>
      {!answered ? (
        <div className="button-row">
          <button type="button" className="button listen-play" onClick={() => playPrompt(promptId)}>
            Play
          </button>
        </div>
      ) : null}
      {!answered && !hasPlayed ? (
        <p className="muted listen-hint">Press Play first, then choose.</p>
      ) : null}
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
          const toneVisual = choice.tone !== undefined && !(colours === "after_answer" && answered);
          const waiting = !answered && !hasPlayed;
          return (
            <button
              key={choice.id}
              type="button"
              className={`button choice${toneClass}${isAnswer ? " choice-correct" : ""}${
                isChosenWrong ? " choice-wrong" : ""
              }${waiting ? " choice-waiting" : ""}`}
              onClick={() => handleChoose(choice.id)}
              disabled={answered || !hasPlayed}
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
              {toneVisual && choice.tone !== undefined ? (
                <>
                  <span className="sr-only">{choice.label ?? `Tone ${choice.tone}`}</span>
                  <span aria-hidden="true" className="tone-choice-number">
                    {choice.tone}
                  </span>
                  <ToneShape tone={choice.tone} />
                </>
              ) : (
                <>
                  <span className="choice-primary">{view.primary}</span>
                  {view.secondary ? (
                    <span className="choice-secondary">{view.secondary}</span>
                  ) : null}
                </>
              )}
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
