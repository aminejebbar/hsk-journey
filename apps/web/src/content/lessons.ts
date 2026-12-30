// Lessons are static JSON in content/, validated with the shared Zod schemas at load.
import { LessonSchema, type Lesson } from "@hsk-journey/shared";
import rawLesson from "../../../../content/chapter-01/lesson-01.json";

export const lesson: Lesson = LessonSchema.parse(rawLesson);
