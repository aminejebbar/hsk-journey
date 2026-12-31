/**
 * Tone game prototype: one mechanic, two tones (1 flat, 2 rising), 12 sounds.
 * Gentle difficulty: level 1 shows pinyin + contour, level 2 hides pinyin and
 * brings in a second voice, level 3 keeps two voices and no pinyin.
 * The clips come from the approved source (data.gov.tw 5961 via
 * shenzhen-mandarin-audio); `_v2` clips are the second voice in that source.
 */
export type GameTone = 1 | 2;
export type GameLevel = 1 | 2 | 3;

export interface GameRound {
  level: GameLevel;
  audio: string;
  tone: GameTone;
  voice: 1 | 2;
  showPinyin: boolean;
}

export const GAME_ROUNDS: readonly GameRound[] = [
  { level: 1, audio: "ma1", tone: 1, voice: 1, showPinyin: true },
  { level: 1, audio: "ma2", tone: 2, voice: 1, showPinyin: true },
  { level: 1, audio: "ma1", tone: 1, voice: 1, showPinyin: true },
  { level: 1, audio: "ma2", tone: 2, voice: 1, showPinyin: true },
  { level: 2, audio: "ma1_v2", tone: 1, voice: 2, showPinyin: false },
  { level: 2, audio: "ma2", tone: 2, voice: 1, showPinyin: false },
  { level: 2, audio: "ma2_v2", tone: 2, voice: 2, showPinyin: false },
  { level: 2, audio: "ma1", tone: 1, voice: 1, showPinyin: false },
  { level: 3, audio: "ma2_v2", tone: 2, voice: 2, showPinyin: false },
  { level: 3, audio: "ma1_v2", tone: 1, voice: 2, showPinyin: false },
  { level: 3, audio: "ma1", tone: 1, voice: 1, showPinyin: false },
  { level: 3, audio: "ma2", tone: 2, voice: 1, showPinyin: false },
];

export const LEVEL_TIPS: Record<GameLevel, string> = {
  1: "Two shapes: high and flat (1), rising (2). Tap the shape you hear.",
  2: "No pinyin now. Listen to the shape.",
  3: "Two voices, same two shapes. You know this.",
};

export function wrongMessage(tone: GameTone): string {
  return tone === 1 ? "Not quite: mā stays high and flat." : "Not quite: má rises.";
}

export function correctMessage(tone: GameTone): string {
  return tone === 1 ? "Yes — high and flat." : "Yes — rising.";
}

/** Rounds solved so far: one more when the current round is solved. */
export function solvedCount(roundIndex: number, solved: boolean, total: number): number {
  return Math.min(Math.max(0, roundIndex + (solved ? 1 : 0)), total);
}

export function toneCounts(rounds: readonly GameRound[]): { 1: number; 2: number } {
  let one = 0;
  let two = 0;
  for (const round of rounds) {
    if (round.tone === 1) one++;
    else two++;
  }
  return { 1: one, 2: two };
}
