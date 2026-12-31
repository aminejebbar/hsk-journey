import { getItem, removeItem, setItem } from "../storage/persist";

export interface ListenAnswer {
  chose: string;
  correct: boolean;
  message: string;
}

/** Progress of one listen_choose exercise, saved per step key so a reload resumes it. */
export interface ListenProgress {
  rounds: string[];
  roundIndex: number;
  answer: ListenAnswer | null;
  misses: Record<string, number>;
}

const STORAGE_PREFIX = "hsk-journey:listen-progress:v1:";

export function listenProgressKey(stepKey: string): string {
  return `${STORAGE_PREFIX}${stepKey}`;
}

export function loadListenProgress(stepKey: string): ListenProgress | null {
  if (!stepKey) return null;
  try {
    const raw = getItem(listenProgressKey(stepKey));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ListenProgress>;
    if (!Array.isArray(parsed.rounds) || parsed.rounds.length === 0) return null;
    if (!parsed.rounds.every((round) => typeof round === "string")) return null;
    const rounds = parsed.rounds;
    const rawIndex = typeof parsed.roundIndex === "number" ? Math.trunc(parsed.roundIndex) : 0;
    const roundIndex = Math.min(Math.max(0, rawIndex), rounds.length - 1);
    let answer: ListenAnswer | null = null;
    if (parsed.answer && typeof parsed.answer === "object") {
      const candidate = parsed.answer as Partial<ListenAnswer>;
      if (typeof candidate.chose === "string" && typeof candidate.message === "string") {
        answer = {
          chose: candidate.chose,
          correct: candidate.correct === true,
          message: candidate.message,
        };
      }
    }
    const misses: Record<string, number> = {};
    if (parsed.misses && typeof parsed.misses === "object") {
      for (const [key, value] of Object.entries(parsed.misses)) {
        if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
          misses[key] = Math.trunc(value);
        }
      }
    }
    return { rounds, roundIndex, answer, misses };
  } catch {
    return null;
  }
}

export function saveListenProgress(stepKey: string, progress: ListenProgress): void {
  if (!stepKey) return;
  try {
    setItem(listenProgressKey(stepKey), JSON.stringify(progress));
  } catch {
    // Storage can be unavailable; the exercise still works without resume.
  }
}

export function clearListenProgress(stepKey: string): void {
  if (!stepKey) return;
  try {
    removeItem(listenProgressKey(stepKey));
  } catch {
    // Ignore: nothing to clear.
  }
}
