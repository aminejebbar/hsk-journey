// Validates content/**/lesson-*.json against the shared Zod schemas, cross-checks
// audio ids against each chapter manifest and checks that downloaded audio files exist.
// Usage: node scripts/validate-content.ts   (run `node scripts/fetch-audio.mjs` first)
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LessonSchema } from "../packages/shared/src/index.ts";
import { checkLesson, checkManifest, type Manifest } from "./content-checks.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const contentDir = join(root, "content");
const audioDir = join(root, "apps/web/public/audio/zh");

const errors: string[] = [];
let lessonCount = 0;
let sceneCount = 0;
let itemCount = 0;
let audioChecked = 0;
let audioToRecord = 0;

function fail(file: string, message: string): void {
  errors.push(`${file}: ${message}`);
}

function formatIssues(error: { issues: { path: PropertyKey[]; message: string }[] }): string[] {
  return error.issues.map((issue) => {
    const path = issue.path.map(String).join(".");
    return path ? `${path}: ${issue.message}` : issue.message;
  });
}

function readManifest(chapterDir: string, chapterName: string): Manifest | null {
  const manifestPath = join(chapterDir, "audio-manifest.json");
  if (!existsSync(manifestPath)) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch (error) {
    fail(`${chapterName}/audio-manifest.json`, `invalid JSON: ${(error as Error).message}`);
    return null;
  }
  return raw as Manifest;
}

const chapters = existsSync(contentDir)
  ? readdirSync(contentDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && /^chapter-\d+$/.test(entry.name))
      .map((entry) => entry.name)
      .sort()
  : [];

if (chapters.length === 0) {
  fail("content/", "no chapter-* directory found");
}

for (const chapter of chapters) {
  const chapterDir = join(contentDir, chapter);
  const manifest = readManifest(chapterDir, chapter);
  if (!manifest) {
    fail(`${chapter}/audio-manifest.json`, "missing audio manifest");
  } else {
    for (const issue of checkManifest(manifest)) {
      fail(`${chapter}/audio-manifest.json`, issue);
    }
    for (const entry of manifest.files) {
      if (entry.url === null) {
        audioToRecord++;
        continue;
      }
      const filePath = join(audioDir, entry.file);
      if (!existsSync(filePath)) {
        fail(
          `${chapter}/audio-manifest.json`,
          `missing audio file "${entry.file}" (run node scripts/fetch-audio.mjs)`,
        );
      } else if (statSync(filePath).size === 0) {
        fail(`${chapter}/audio-manifest.json`, `audio file "${entry.file}" is empty`);
      } else {
        audioChecked++;
      }
    }
  }

  const lessonFiles = readdirSync(chapterDir)
    .filter((name) => /^lesson-\d+\.json$/.test(name))
    .sort();

  for (const lessonFile of lessonFiles) {
    const relative = `${chapter}/${lessonFile}`;
    let raw: unknown;
    try {
      raw = JSON.parse(readFileSync(join(chapterDir, lessonFile), "utf8"));
    } catch (error) {
      fail(relative, `invalid JSON: ${(error as Error).message}`);
      continue;
    }
    const parsed = LessonSchema.safeParse(raw);
    if (!parsed.success) {
      for (const message of formatIssues(parsed.error)) fail(relative, message);
      continue;
    }
    const lesson = parsed.data;
    for (const message of checkLesson(lesson, manifest)) fail(relative, message);
    lessonCount++;
    itemCount += lesson.items.length;
    sceneCount += lesson.scenes.length;
  }
}

if (errors.length > 0) {
  console.error(`Content validation failed with ${errors.length} issue(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(
  `Content OK: ${lessonCount} lesson(s), ${sceneCount} scene(s), ${itemCount} item(s); ` +
    `${audioChecked} audio file(s) present, ${audioToRecord} still to record.`,
);
