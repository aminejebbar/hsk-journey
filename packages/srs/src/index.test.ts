import { describe, expect, it } from "vitest";
import type { ReviewEvent, Skill } from "@hsk-journey/shared";
import { cardKey, dueCards, eventsToCards } from "./index";

let counter = 0;

function reviewEvent(partial: {
  item?: string;
  skill?: Skill;
  rating: ReviewEvent["rating"];
  at: string;
  id?: string;
}): ReviewEvent {
  counter += 1;
  return {
    id: partial.id ?? `00000000-0000-4000-8000-${String(counter).padStart(12, "0")}`,
    kind: "review",
    item_id: partial.item ?? "a1",
    skill: partial.skill ?? "speak",
    rating: partial.rating,
    occurred_at: partial.at,
  };
}

const T0 = "2026-01-01T10:00:00.000Z";
const T1 = "2026-01-02T10:00:00.000Z";

describe("eventsToCards", () => {
  it("returns no cards for no events", async () => {
    expect(await eventsToCards([])).toEqual([]);
  });

  it("turns one good review into a review card", async () => {
    const [card, ...rest] = await eventsToCards([reviewEvent({ rating: "good", at: T0 })]);
    expect(rest).toEqual([]);
    expect(card).toMatchObject({
      itemId: "a1",
      skill: "speak",
      state: "review",
      lastReview: T0,
      reps: 1,
      lapses: 0,
    });
    expect(card!.stability).toBeGreaterThan(0);
    expect(card!.difficulty).toBeGreaterThan(0);
    expect(Date.parse(card!.due)).toBeGreaterThan(Date.parse(T0));
  });

  it("keeps one card per item and skill", async () => {
    const cards = await eventsToCards([
      reviewEvent({ item: "a1", skill: "speak", rating: "good", at: T0 }),
      reviewEvent({ item: "a1", skill: "listen", rating: "good", at: T0 }),
      reviewEvent({ item: "o1", skill: "speak", rating: "good", at: T0 }),
    ]);
    expect(cards.map((card) => cardKey(card.itemId, card.skill))).toEqual([
      "a1:listen",
      "a1:speak",
      "o1:speak",
    ]);
    expect(cards.every((card) => card.reps === 1)).toBe(true);
  });

  it("replays events in time order whatever the input order", async () => {
    const first = reviewEvent({ rating: "good", at: T0 });
    const second = reviewEvent({ rating: "again", at: T1 });
    const ordered = await eventsToCards([first, second]);
    const shuffled = await eventsToCards([second, first]);
    expect(shuffled).toEqual(ordered);
    expect(ordered[0]).toMatchObject({ reps: 2, lapses: 1, state: "relearning" });
  });

  it("ignores a duplicate event id", async () => {
    const event = reviewEvent({ rating: "good", at: T0 });
    const once = await eventsToCards([event]);
    const twice = await eventsToCards([event, event]);
    expect(twice).toEqual(once);
    expect(twice[0]).toMatchObject({ reps: 1 });
  });

  it("is deterministic across calls", async () => {
    const events = [
      reviewEvent({ rating: "good", at: T0 }),
      reviewEvent({ rating: "hard", at: T1 }),
    ];
    expect(await eventsToCards(events)).toEqual(await eventsToCards(events));
  });

  it("rates a hard first try differently from a good first try", async () => {
    const [good] = await eventsToCards([reviewEvent({ rating: "good", at: T0 })]);
    const [hard] = await eventsToCards([reviewEvent({ rating: "hard", at: T0 })]);
    expect(hard!.difficulty).toBeGreaterThan(good!.difficulty);
    expect(hard!.state).not.toBe(good!.state);
  });
});

describe("dueCards", () => {
  it("returns the cards due at or before now, earliest first", async () => {
    const cards = await eventsToCards([
      reviewEvent({ item: "a1", skill: "speak", rating: "again", at: T0 }),
      reviewEvent({ item: "o1", skill: "speak", rating: "good", at: T0 }),
    ]);
    const sorted = [...cards].sort((a, b) => Date.parse(a.due) - Date.parse(b.due));
    const early = sorted[0]!;
    const late = sorted[sorted.length - 1]!;

    expect(dueCards(cards, new Date(Date.parse(early.due) - 1))).toEqual([]);
    expect(dueCards(cards, new Date(Date.parse(early.due)))).toEqual([early]);
    const all = dueCards(cards, new Date(Date.parse(late.due) + 1000));
    expect(all.map((card) => cardKey(card.itemId, card.skill))).toEqual(
      sorted.map((card) => cardKey(card.itemId, card.skill)),
    );
  });
});
