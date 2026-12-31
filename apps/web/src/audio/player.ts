// Audio files are downloaded by `node scripts/fetch-audio.mjs` into
// apps/web/public/audio/zh/ and served statically. The manifest maps audio ids to files.
import rawManifest from "../../../../content/chapter-01/audio-manifest.json";

interface ManifestEntry {
  id: string;
  file: string;
  url: string | null;
  source: string;
}

const entries = new Map<string, ManifestEntry>(
  (rawManifest as { files: ManifestEntry[] }).files.map((entry) => [entry.id, entry]),
);

export function audioFile(id: string): string {
  const entry = entries.get(id);
  if (!entry) throw new Error(`Unknown audio id: ${id}`);
  return entry.file;
}

export function audioUrl(id: string): string {
  return `/audio/zh/${audioFile(id)}`;
}

/** Slow playback uses playbackRate 0.7 with pitch preserved (TECH_SPEC section 7). */
export const SLOW_PLAYBACK_RATE = 0.7;

/**
 * All clips play at 55 % volume (about -5 dB) so the source recordings, whose
 * peaks sit near 0 dBFS, sound softer and never clip on a phone speaker.
 */
export const PLAYBACK_VOLUME = 0.55;

let current: HTMLAudioElement | null = null;
let unlocked = false;

/** Call once on the first user tap (iOS requires audio to be unlocked by a gesture). */
export function unlockAudio(): void {
  if (unlocked || typeof AudioContext === "undefined") return;
  unlocked = true;
  try {
    const context = new AudioContext();
    void context.resume();
  } catch {
    // Audio unlock is best effort; playback still works after a direct tap in most browsers.
  }
}

export function stopAudio(): void {
  if (!current) return;
  current.pause();
  current.removeAttribute("src");
  current = null;
}

export interface PlayOptions {
  slow?: boolean;
  onEnded?: () => void;
  onError?: () => void;
}

/** Play one audio id, stopping any previous clip. Safe to call from a click handler. */
export function playAudio(id: string, options: PlayOptions = {}): void {
  stopAudio();
  let url: string;
  try {
    url = audioUrl(id);
  } catch {
    options.onError?.();
    return;
  }
  const audio = new Audio(url);
  audio.preservesPitch = true;
  audio.playbackRate = options.slow ? SLOW_PLAYBACK_RATE : 1;
  audio.volume = PLAYBACK_VOLUME;
  current = audio;
  audio.addEventListener("ended", () => {
    if (current === audio) current = null;
    options.onEnded?.();
  });
  audio.addEventListener("error", () => {
    if (current === audio) current = null;
    options.onError?.();
  });
  void audio.play().catch((error: unknown) => {
    if (current === audio) current = null;
    // A play interrupted by stopAudio (pause before the sound started) is not a load error.
    if (error instanceof DOMException && error.name === "AbortError") return;
    options.onError?.();
  });
}
