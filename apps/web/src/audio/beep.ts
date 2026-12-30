/** Short security-gate beep generated with Web Audio (no audio file, no dependency). */
export interface BeepOptions {
  frequencyHz?: number;
  durationMs?: number;
  volume?: number;
}

/** Play a short beep. Returns false when Web Audio is unavailable or fails (never throws). */
export function playBeep(options: BeepOptions = {}): boolean {
  const AudioContextCtor = (globalThis as { AudioContext?: typeof AudioContext }).AudioContext;
  if (typeof AudioContextCtor !== "function") return false;
  const { frequencyHz = 880, durationMs = 180, volume = 0.2 } = options;
  try {
    const context = new AudioContextCtor();
    void context.resume().catch(() => {});
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequencyHz;
    const now = context.currentTime;
    const duration = durationMs / 1000;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
    oscillator.onended = () => {
      void context.close().catch(() => {});
    };
    return true;
  } catch {
    return false;
  }
}
