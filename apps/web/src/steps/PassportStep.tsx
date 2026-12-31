import { useState } from "react";
import type { Item, PassportStep as PassportStepData } from "@hsk-journey/shared";
import { HanziReveal } from "../components/HanziReveal";
import { loadPassportStamped, savePassportStamped, stampPassportItems } from "./passport";
import type { StepProps } from "./types";

/**
 * Passport: stamps the new items of the lesson and sends them to spaced
 * repetition (one review event per item). No score: the stamp is the reward.
 * One tap always moves forward, so the learner is never blocked.
 */
export function PassportStep({ step, lesson, stepKey = "", onDone }: StepProps<PassportStepData>) {
  const [stamped, setStamped] = useState(() => loadPassportStamped(stepKey));
  const items = step.items
    .map((id) => lesson.items.find((candidate) => candidate.id === id))
    .filter((item): item is Item => item !== undefined);

  function handleAction() {
    if (stamped) {
      onDone();
      return;
    }
    stampPassportItems(items.map((item) => item.id));
    savePassportStamped(stepKey);
    setStamped(true);
  }

  return (
    <div className="card step-card passport">
      <p className="speaker">Passport</p>
      <p className="step-text">
        {stamped
          ? "Your passport is stamped."
          : "Stamp the new sounds and words. They go to your review."}
      </p>
      {items.length === 0 ? (
        <p className="muted">Nothing new to stamp yet.</p>
      ) : (
        <ul className="passport-list">
          {items.map((item) => (
            <li
              key={item.id}
              className={stamped ? "passport-stamp passport-stamp-done" : "passport-stamp"}
            >
              {item.hanzi ? (
                <HanziReveal item={item} className="passport-reveal" />
              ) : (
                <span
                  className={`pinyin passport-pinyin${item.tone ? ` pinyin-tone-${item.tone}` : ""}`}
                >
                  {item.pinyin}
                </span>
              )}
              {stamped ? (
                <span className="passport-mark">
                  <span aria-hidden="true">✓</span>
                  <span className="sr-only">Stamped</span>
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      <div className="button-row">
        <button type="button" className="button button-primary" onClick={handleAction}>
          {stamped ? "Continue" : "Stamp my passport"}
        </button>
      </div>
    </div>
  );
}
