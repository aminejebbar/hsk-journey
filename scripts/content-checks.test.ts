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
        { type: "trace", shape: "flat", audio: ["a1"] },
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
            {
              type: "listen_choose",
              prompt_audio: "a1",
              choices: [{ id: "a1" }, { id: "a1" }],
            },
          ],
        },
      ],
    });
    const issues = checkLesson(withListen, manifest);
    expect(issues).toContain(
      "scene 1.4 step 2 (listen_choose): step type not implemented in the client yet",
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
    expect(
      issues.some((issue) =>
        issue.includes("scene 1.3 step 1 (passport): step type not implemented in the client yet"),
      ),
    ).toBe(true);
  });

  it("reports a missing manifest", () => {
    expect(checkLesson(lesson, null)).toContain("chapter audio manifest is missing");
  });
});
