import { describe, expect, it } from "vitest";
import { LessonSchema } from "../packages/shared/src/index.ts";
import {
  audioIdsUsedByLesson,
  checkLesson,
  checkManifest,
  type Manifest,
} from "./content-checks.ts";

const manifest: Manifest = {
  chapter: 1,
  files: [
    {
      id: "a1",
      lessons: [1],
      source: "data.gov.tw 5961",
      url: "https://example.test/a1.m4a",
      file: "a1.m4a",
      reviewed: false,
    },
    {
      id: "ni3_hao3",
      lessons: [1, 6],
      source: "to_record",
      url: null,
      file: "ni3_hao3.m4a",
      reviewed: false,
    },
  ],
};

const lesson = LessonSchema.parse({
  lesson_id: "hsk1-l01",
  version: 1,
  items: [{ id: "a1", kind: "syllable", pinyin: "ā", spoken: "ā", tone: 1, audio: "a1" }],
  scenes: [
    {
      id: "1.3",
      background: "security_gate",
      steps: [
        { type: "say", speaker: "tuantuan", text: "High and flat." },
        { type: "recap", text: "High and flat." },
        { type: "speak", item: "a1", mode: "tone", max_tries: 2 },
      ],
    },
  ],
});

describe("checkManifest", () => {
  it("accepts a well-formed manifest", () => {
    expect(checkManifest(manifest)).toEqual([]);
  });

  it("reports duplicate ids, mismatched files and bad urls", () => {
    const issues = checkManifest({
      chapter: 1,
      files: [
        manifest.files[0]!,
        { ...manifest.files[0]!, file: "other.m4a", url: "http://insecure.test/a1.m4a" },
        { ...manifest.files[1]!, source: "somewhere" },
      ],
    });
    expect(issues.some((issue) => issue.includes("duplicate manifest id"))).toBe(true);
    expect(issues.some((issue) => issue.includes("does not match the id"))).toBe(true);
    expect(issues.some((issue) => issue.includes("https url"))).toBe(true);
    expect(issues.some((issue) => issue.includes('no url but source is "somewhere"'))).toBe(true);
  });
});

describe("checkLesson", () => {
  it("accepts a lesson whose audio ids are all in the manifest", () => {
    expect(checkLesson(lesson, manifest)).toEqual([]);
  });

  it("lists every audio id a lesson depends on", () => {
    expect(audioIdsUsedByLesson(lesson)).toEqual(["a1"]);
  });

  it("rejects a step type that has no component yet", () => {
    const withListen = LessonSchema.parse({
      lesson_id: "hsk1-l01",
      version: 1,
      items: [{ id: "a1", kind: "syllable", pinyin: "ā", spoken: "ā", tone: 1, audio: "a1" }],
      scenes: [
        {
          id: "1.4",
          background: "hall",
          steps: [
            { type: "say", speaker: "tuantuan", text: "Listen." },
            { type: "input", targets: ["a1"] },
          ],
        },
      ],
    });
    const issues = checkLesson(withListen, manifest);
    expect(issues).toContain(
      "scene 1.4 step 2 (input): step type not implemented in the client yet",
    );
  });

  it("reports unknown audio ids, to_record audio, unknown items and duplicates", () => {
    const broken = LessonSchema.parse({
      lesson_id: "hsk1-l01",
      version: 1,
      items: [
        { id: "a1", kind: "syllable", pinyin: "ā", spoken: "ā", audio: "a1" },
        { id: "a1", kind: "syllable", pinyin: "á", spoken: "á", audio: "zz9" },
        { id: "ni3_hao3", kind: "word", pinyin: "nǐ hǎo", spoken: "ní hǎo", audio: "ni3_hao3" },
      ],
      scenes: [
        {
          id: "1.3",
          background: "security_gate",
          steps: [{ type: "speak", item: "missing1", mode: "tone" }],
        },
        {
          id: "1.3",
          background: "security_gate",
          steps: [{ type: "passport", items: ["nope2"] }],
        },
      ],
    });
    const issues = checkLesson(broken, manifest);
    expect(issues).toContain('duplicate item id "a1"');
    expect(issues).toContain('duplicate scene id "1.3"');
    expect(issues).toContain('audio id "zz9" is not listed in the chapter audio manifest');
    expect(issues).toContain('audio id "ni3_hao3" is marked to_record and has no recording yet');
    expect(issues.some((issue) => issue.includes('unknown item "missing1"'))).toBe(true);
    expect(issues.some((issue) => issue.includes('unknown item "nope2"'))).toBe(true);
  });

  it("rejects a trace step, which was removed after player feedback", () => {
    const withTrace = LessonSchema.parse({
      lesson_id: "hsk1-l01",
      version: 1,
      items: [{ id: "a1", kind: "syllable", pinyin: "ā", spoken: "ā", tone: 1, audio: "a1" }],
      scenes: [
        {
          id: "1.4",
          background: "hall",
          steps: [{ type: "trace", shape: "flat", audio: ["a1"] }],
        },
      ],
    });
    const issues = checkLesson(withTrace, manifest);
    expect(issues).toContain(
      "scene 1.4 step 1 (trace): step type not implemented in the client yet",
    );
  });

  it("accepts the implemented step types added for lesson 1", () => {
    const withNewSteps = LessonSchema.parse({
      lesson_id: "hsk1-l01",
      version: 1,
      items: [{ id: "a1", kind: "syllable", pinyin: "ā", spoken: "ā", tone: 1, audio: "a1" }],
      scenes: [
        {
          id: "1.4",
          background: "hall",
          steps: [
            { type: "recap", text: "You met the sound." },
            { type: "passport", items: ["a1"] },
            {
              type: "review",
              min: 1,
              max: 2,
              exercises: [
                {
                  type: "listen_choose",
                  prompt_audio: ["a1"],
                  choices: [{ id: "a1" }, { id: "a1" }],
                },
              ],
            },
          ],
        },
      ],
    });
    expect(checkLesson(withNewSteps, manifest)).toEqual([]);
  });

  it("reports a missing manifest", () => {
    expect(checkLesson(lesson, null)).toContain("chapter audio manifest is missing");
  });
});

describe("review exercises and listen feedback coverage", () => {
  const extendedManifest: Manifest = {
    chapter: 1,
    files: [
      ...manifest.files,
      {
        id: "a2",
        lessons: [1],
        source: "data.gov.tw 5961",
        url: "https://example.test/a2.m4a",
        file: "a2.m4a",
        reviewed: false,
      },
    ],
  };

  const reviewLesson = LessonSchema.parse({
    lesson_id: "hsk1-l01",
    version: 1,
    items: [{ id: "a1", kind: "syllable", pinyin: "ā", spoken: "ā", tone: 1, audio: "a1" }],
    scenes: [
      {
        id: "1.14",
        background: "exit",
        steps: [
          {
            type: "review",
            min: 4,
            max: 8,
            exercises: [
              {
                type: "listen_choose",
                prompt_audio: ["a2"],
                choices: [{ id: "a2" }, { id: "a1" }],
                feedback: {
                  right: { a2: "Yes — á." },
                  wrong: [{ heard: "a2", chose: "a1", text: "You chose ā." }],
                },
              },
              { type: "speak", item: "a1", mode: "tone" },
            ],
          },
        ],
      },
    ],
  });

  it("collects the audio ids used inside review exercises", () => {
    expect(audioIdsUsedByLesson(reviewLesson)).toEqual(["a1", "a2"]);
  });

  it("reports a review exercise that uses unknown audio or an unknown item", () => {
    const broken = LessonSchema.parse({
      ...reviewLesson,
      scenes: [
        {
          id: "1.14",
          background: "exit",
          steps: [
            {
              type: "review",
              exercises: [
                {
                  type: "listen_choose",
                  prompt_audio: ["zz9"],
                  choices: [{ id: "a1" }, { id: "a2" }],
                },
                { type: "speak", item: "nope", mode: "tone" },
              ],
            },
          ],
        },
      ],
    });
    const issues = checkLesson(broken, manifest);
    expect(issues).toContain('audio id "zz9" is not listed in the chapter audio manifest');
    expect(issues.some((issue) => issue.includes('exercise 2 (speak): unknown item "nope"'))).toBe(
      true,
    );
  });

  const listenLesson = (feedback: unknown) =>
    LessonSchema.parse({
      lesson_id: "hsk1-l01",
      version: 1,
      items: [{ id: "a1", kind: "syllable", pinyin: "ā", spoken: "ā", tone: 1, audio: "a1" }],
      scenes: [
        {
          id: "1.10",
          background: "baggage_carousel",
          steps: [
            {
              type: "listen_choose",
              prompt_audio: ["a1", "a2"],
              choices: [
                { id: "a1", label: "Tone 1" },
                { id: "a2", label: "Tone 2" },
              ],
              feedback,
            },
          ],
        },
      ],
    });

  it("accepts a listen_choose whose every answer is explained", () => {
    const complete = listenLesson({
      right: { a1: "Yes — ā.", a2: "Yes — á." },
      wrong: [
        { heard: "a1", chose: "a2", text: "You chose tone 2." },
        { heard: "a2", chose: "a1", text: "You chose tone 1." },
      ],
    });
    expect(checkLesson(complete, extendedManifest)).toEqual([]);
  });

  it("reports a missing right message and a missing wrong-answer row", () => {
    const incomplete = listenLesson({
      right: { a1: "Yes — ā." },
      wrong: [{ heard: "a1", chose: "a2", text: "You chose tone 2." }],
    });
    const issues = checkLesson(incomplete, extendedManifest);
    expect(issues.some((issue) => issue.includes('no right-answer feedback for "a2"'))).toBe(true);
    expect(
      issues.some((issue) =>
        issue.includes('no wrong-answer feedback for heard "a2" and chose "a1"'),
      ),
    ).toBe(true);
  });

  it("reports a choice without a mark-free label when colours are hidden", () => {
    const hidden = LessonSchema.parse({
      lesson_id: "hsk1-l01",
      version: 1,
      items: [{ id: "a1", kind: "syllable", pinyin: "ā", spoken: "ā", tone: 1, audio: "a1" }],
      scenes: [
        {
          id: "1.11",
          background: "baggage_carousel",
          steps: [
            {
              type: "listen_choose",
              prompt_audio: ["a1"],
              choices: [{ id: "a1" }, { id: "a2" }],
              colours: "after_answer",
            },
          ],
        },
      ],
    });
    const issues = checkLesson(hidden, extendedManifest);
    expect(issues.some((issue) => issue.includes('choice "a1" needs a label'))).toBe(true);
    expect(issues.some((issue) => issue.includes('choice "a2" needs a label'))).toBe(true);
  });
});
