import { useState } from "react";
import type { Item } from "@hsk-journey/shared";
import { playAudio } from "../audio/player";

/**
 * Characters first: shows the Chinese characters. Tapping, clicking or pressing
 * Enter/Space on the button reveals the pinyin and translation and plays the
 * audio clip. The tone mark is shown only after the reveal (characters-first
 * exception to "tone marks always visible", see docs/DECISIONS.md).
 */
export function HanziReveal({ item, className = "" }: { item: Item; className?: string }) {
  const [revealed, setRevealed] = useState(false);
  if (!item.hanzi) return null;
  return (
    <button
      type="button"
      className={`hanzi-reveal${className ? ` ${className}` : ""}`}
      aria-expanded={revealed}
      onClick={() => {
        setRevealed(true);
        playAudio(item.audio);
      }}
    >
      <span className="hanzi-reveal-char">{item.hanzi}</span>
      {revealed ? (
        <span className="hanzi-reveal-details">
          <span
            className={`hanzi-reveal-pinyin pinyin${item.tone ? ` pinyin-tone-${item.tone}` : ""}`}
          >
            {item.pinyin}
          </span>
          {item.meaning ? <span className="hanzi-reveal-meaning">{item.meaning}</span> : null}
        </span>
      ) : (
        <span className="hanzi-reveal-hint">Tap to hear and see pinyin</span>
      )}
    </button>
  );
}
