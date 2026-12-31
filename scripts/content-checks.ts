import {
  IMPLEMENTED_STEP_TYPES,
  type Lesson,
  type ListenChooseStep,
  type Step,
} from "../packages/shared/src/index.ts";

const IMPLEMENTED_STEPS: ReadonlySet<string> = new Set(IMPLEMENTED_STEP_TYPES);

export interface ManifestFile {
  id: string;
  lessons: number[];
  source: string;
  url: string | null;
  file: string;
  reviewed: boolean;
}

export interface Manifest {
  chapter: number;
  files: ManifestFile[];
}

/** Structural checks on one chapter audio manifest. Pure: no file system access. */
export function checkManifest(manifest: Manifest): string[] {
  const issues: string[] = [];
  const seen = new Set<string>();
  for (const entry of manifest.files) {
    if (seen.has(entry.id)) issues.push(`duplicate manifest id "${entry.id}"`);
    seen.add(entry.id);

    const dot = entry.file.lastIndexOf(".");
    const stem = dot === -1 ? entry.file : entry.file.slice(0, dot);
    if (dot === -1) issues.push(`manifest id "${entry.id}": file "${entry.file}" has no extension`);
    if (stem !== entry.id) {
      issues.push(`manifest id "${entry.id}": file "${entry.file}" does not match the id`);
    }

    if (entry.url === null && entry.source !== "to_record") {
      issues.push(`manifest id "${entry.id}": no url but source is "${entry.source}"`);
    }
    if (entry.url !== null && entry.source === "to_record") {
      issues.push(`manifest id "${entry.id}": has a url but source is "to_record"`);
    }
    if (entry.url === null && entry.source === "to_record") continue;
    if (typeof entry.url !== "string" || !/^https:\/\//.test(entry.url)) {
      issues.push(`manifest id "${entry.id}": url must be an https url`);
    }
  }
  return issues;
}

function collectStepAudio(step: Step, add: (id: string) => void): void {
  switch (step.type) {
    case "say":
      if (step.audio) add(step.audio);
      break;
    case "trace":
      step.audio.forEach(add);
      break;
    case "listen_choose":
      if (typeof step.prompt_audio === "string") add(step.prompt_audio);
      else step.prompt_audio.forEach(add);
      step.choices.forEach((choice) => add(choice.id));
      break;
    case "input":
    case "build":
      step.targets.forEach(add);
      break;
    case "review":
      step.exercises?.forEach((exercise) => collectStepAudio(exercise, add));
      break;
    default:
      break;
  }
}

/**
 * A listening exercise must explain every answer: one right message per prompt
 * and one wrong message for every (heard, chose) pair. With hidden marks
 * (`after_answer` or `never`) every choice needs a mark-free label to show.
 */
function checkListenChoose(step: ListenChooseStep, where: string, issues: string[]): void {
  if (step.colours === "after_answer" || step.colours === "never") {
    for (const choice of step.choices) {
      if (!choice.label) {
        issues.push(
          `${where}: choice "${choice.id}" needs a label when colours is "${step.colours}"`,
        );
      }
    }
  }
  if (!step.feedback) return;
  const prompts =
    typeof step.prompt_audio === "string" ? [step.prompt_audio] : [...new Set(step.prompt_audio)];
  for (const prompt of prompts) {
    if (!step.feedback.right[prompt]) {
      issues.push(`${where}: no right-answer feedback for "${prompt}"`);
    }
    for (const choice of step.choices) {
      if (choice.id === prompt) continue;
      const covered = step.feedback.wrong.some(
        (row) => row.heard === prompt && row.chose === choice.id,
      );
      if (!covered) {
        issues.push(
          `${where}: no wrong-answer feedback for heard "${prompt}" and chose "${choice.id}"`,
        );
      }
    }
  }
}

/** Audio ids a lesson depends on: every item audio plus step-level audio. */
export function audioIdsUsedByLesson(lesson: Lesson): string[] {
  const ids = new Set<string>();
  lesson.items.forEach((item) => ids.add(item.audio));
  for (const scene of lesson.scenes) {
    for (const step of scene.steps) collectStepAudio(step, (id) => ids.add(id));
  }
  return [...ids];
}

/**
 * Cross-reference checks between a parsed lesson and its chapter manifest.
 * `manifest` is null when the chapter has no manifest file.
 */
export function checkLesson(lesson: Lesson, manifest: Manifest | null): string[] {
  const issues: string[] = [];

  const itemIds = new Set<string>();
  for (const item of lesson.items) {
    if (itemIds.has(item.id)) issues.push(`duplicate item id "${item.id}"`);
    itemIds.add(item.id);
  }

  const sceneIds = new Set<string>();
  for (const scene of lesson.scenes) {
    if (sceneIds.has(scene.id)) issues.push(`duplicate scene id "${scene.id}"`);
    sceneIds.add(scene.id);
  }

  for (const scene of lesson.scenes) {
    scene.steps.forEach((step, index) => {
      const where = `scene ${scene.id} step ${index + 1} (${step.type})`;
      if (!IMPLEMENTED_STEPS.has(step.type)) {
        issues.push(`${where}: step type not implemented in the client yet`);
      }
      if (step.type === "speak" && !itemIds.has(step.item)) {
        issues.push(`${where}: unknown item "${step.item}"`);
      }
      if (step.type === "passport") {
        for (const item of step.items) {
          if (!itemIds.has(item)) issues.push(`${where}: unknown item "${item}"`);
        }
      }
      if (step.type === "listen_choose") {
        checkListenChoose(step, where, issues);
      }
      if (step.type === "review") {
        step.exercises?.forEach((exercise, exerciseIndex) => {
          const innerWhere = `${where} exercise ${exerciseIndex + 1} (${exercise.type})`;
          if (exercise.type === "speak" && !itemIds.has(exercise.item)) {
            issues.push(`${innerWhere}: unknown item "${exercise.item}"`);
          }
          if (exercise.type === "listen_choose") {
            checkListenChoose(exercise, innerWhere, issues);
          }
        });
      }
    });
  }

  if (!manifest) {
    issues.push("chapter audio manifest is missing");
    return issues;
  }

  const manifestById = new Map(manifest.files.map((entry) => [entry.id, entry]));
  for (const audioId of audioIdsUsedByLesson(lesson)) {
    const entry = manifestById.get(audioId);
    if (!entry) {
      issues.push(`audio id "${audioId}" is not listed in the chapter audio manifest`);
    } else if (entry.url === null) {
      issues.push(`audio id "${audioId}" is marked to_record and has no recording yet`);
    }
  }
  return issues;
}
