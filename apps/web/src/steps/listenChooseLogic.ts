import type { Item, ListenChoice, ListenChooseStep } from "@hsk-journey/shared";

export type RandomSource = () => number;

/** Fisher-Yates shuffle on a copy; never mutates the input. */
export function shuffle<T>(items: readonly T[], random: RandomSource = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const current = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = current;
  }
  return copy;
}

/**
 * Prompt sequence for one play: the pool is shuffled, so a balanced pool
 * (each id listed the same number of times) stays balanced in a random order.
 * If more rounds are asked than the pool holds, the shuffled pool is repeated.
 */
export function buildRounds(
  promptAudio: string | readonly string[],
  rounds?: number,
  random: RandomSource = Math.random,
): string[] {
  const pool = typeof promptAudio === "string" ? [promptAudio] : [...promptAudio];
  if (pool.length === 0) return [];
  const total = rounds && rounds > 0 ? rounds : pool.length;
  const result: string[] = [];
  while (result.length < total) {
    result.push(...shuffle(pool, random));
  }
  return result.slice(0, total);
}

/**
 * Sounds to play automatically after an answer: none after a correct answer
 * (player feedback: no replay on success), the correct sound then the chosen
 * one after a wrong answer so the difference is heard.
 */
export function replayPlan(correct: boolean, promptId: string, chose: string): string[] {
  return correct ? [] : [promptId, chose];
}

export interface ListenFeedbackResult {
  correct: boolean;
  message: string;
}

/** Feedback for one answer: right message for a hit, the written explanation for a miss. */
export function feedbackFor(
  step: ListenChooseStep,
  heard: string,
  chose: string,
  answerLabel: string,
): ListenFeedbackResult {
  if (heard === chose) {
    return { correct: true, message: step.feedback?.right[heard] ?? "Yes." };
  }
  const row = step.feedback?.wrong.find((entry) => entry.heard === heard && entry.chose === chose);
  return {
    correct: false,
    message: row?.text ?? `Not this one. The answer is ${answerLabel}.`,
  };
}

export type ChoiceColours = "always" | "after_answer" | "never";

export interface ChoiceView {
  /** Main text on the choice button. */
  primary: string;
  /** Second line, e.g. the tone description revealed after the answer. */
  secondary: string | null;
  /** Tone number for the colour class, or null when no tone colour is shown. */
  tone: number | null;
}

export function findItem(lesson: { items: readonly Item[] }, audioId: string): Item | undefined {
  return lesson.items.find((item) => item.id === audioId || item.audio === audioId);
}

/**
 * What a choice button shows.
 * - `always`: the label (or marked pinyin) with its tone colour from the start.
 * - `after_answer`: before the answer only the mark-free label (no tone colour);
 *   after the answer the marked syllable is revealed with its tone colour.
 * - `never`: the mark-free label only, never a tone colour.
 */
export function choiceView(
  choice: ListenChoice,
  item: Item | undefined,
  colours: ChoiceColours,
  answered: boolean,
): ChoiceView {
  const marked = item?.pinyin ?? choice.label ?? choice.id;
  const blind = choice.label ?? item?.pinyin ?? choice.id;
  const tone = item?.tone ?? null;
  if (colours === "always") {
    return { primary: choice.label ?? marked, secondary: null, tone };
  }
  if (colours === "never" || !answered) {
    return { primary: blind, secondary: null, tone: null };
  }
  return { primary: marked, secondary: blind !== marked ? blind : null, tone };
}

/** Label used when feedback has to fall back to naming the answer. */
export function answerLabel(
  step: ListenChooseStep,
  lesson: { items: readonly Item[] },
  audioId: string,
): string {
  const choice = step.choices.find((candidate) => candidate.id === audioId);
  const item = findItem(lesson, audioId);
  return choice?.label ?? item?.pinyin ?? audioId;
}
