import { EventSchema } from "@hsk-journey/shared";
import { describe, expect, it } from "vitest";
import { makeProgressEvent, makeReviewEvent, ratingForSpeakTry } from "./events";

describe("ratingForSpeakTry", () => {
  it("maps a missed try to again, a second-try pass to hard and a first-try pass to good", () => {
    expect(ratingForSpeakTry(false, 0)).toBe("again");
    expect(ratingForSpeakTry(false, 1)).toBe("again");
    expect(ratingForSpeakTry(true, 0)).toBe("good");
    expect(ratingForSpeakTry(true, 1)).toBe("hard");
  });
});

describe("event factories", () => {
  const now = new Date("2026-12-30T03:00:00.000Z");

  it("builds a valid review event with a uuid and ISO time", () => {
    const event = makeReviewEvent("a1", "speak", "good", now);
    expect(EventSchema.parse(event).kind).toBe("review");
    expect(event.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(event.occurred_at).toBe("2026-12-30T03:00:00.000Z");
    expect(event.item_id).toBe("a1");
    expect(event.skill).toBe("speak");
    expect(event.rating).toBe("good");
  });

  it("builds a valid progress event", () => {
    const event = makeProgressEvent("hsk1-l01", "1.3", now);
    expect(EventSchema.parse(event).kind).toBe("progress");
    expect(event.lesson_id).toBe("hsk1-l01");
    expect(event.scene_id).toBe("1.3");
  });

  it("generates unique ids", () => {
    const first = makeReviewEvent("a1", "speak", "again", now);
    const second = makeReviewEvent("a1", "speak", "again", now);
    expect(first.id).not.toBe(second.id);
  });
});
