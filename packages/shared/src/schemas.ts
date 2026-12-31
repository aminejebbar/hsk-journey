import { z } from "zod";

/** Item, audio and lesson ids. Tone numbers are used: `ba1`, `lv4`, neutral = 5. */
export const IdSchema = z
  .string()
  .min(1)
  .regex(/^[a-z][a-z0-9_]*$/, "ids use lowercase letters, digits and underscores only");
export const ItemIdSchema = IdSchema;
export const AudioIdSchema = IdSchema;
export const LessonIdSchema = z
  .string()
  .regex(/^hsk\d-l\d{2}$/, "expected a lesson id like hsk1-l01");
export const SceneIdSchema = z.string().regex(/^\d+\.\d+$/, "expected a scene id like 1.3");

/** 1 high flat, 2 rising, 3 low, 4 falling, 5 neutral. */
export const ToneSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);

export const ItemKindSchema = z.enum(["syllable", "word", "character", "phrase", "sentence"]);

export const ItemSchema = z.object({
  id: ItemIdSchema,
  kind: ItemKindSchema,
  /** Written pinyin, with tone marks. Tone colours follow this form. */
  pinyin: z.string().min(1),
  /** Spoken pinyin, with tone marks. Differs from `pinyin` when tone changes apply. */
  spoken: z.string().min(1),
  tone: ToneSchema.optional(),
  hanzi: z.string().min(1).optional(),
  /** Short English translation shown with the pinyin when the characters are revealed. */
  meaning: z.string().min(1).optional(),
  /** Audio id, resolved through the chapter audio manifest. */
  audio: AudioIdSchema,
});
export type Item = z.infer<typeof ItemSchema>;

/* ---------------------------------- Steps ---------------------------------- */

export const TraceShapeSchema = z.enum(["flat", "rise", "dip", "fall"]);
export const SpeakModeSchema = z.enum(["tone", "burst", "any"]);

export const SayStepSchema = z.object({
  type: z.literal("say"),
  speaker: z.string().min(1),
  text: z.string().min(1),
  audio: AudioIdSchema.optional(),
  continue_label: z.string().min(1).optional(),
});

export const CalibrateStepSchema = z.object({
  type: z.literal("calibrate"),
  prompts: z.array(z.string().min(1)).default([]),
});

export const ListenChoiceSchema = z.object({
  /** Audio id of this choice. */
  id: AudioIdSchema,
  label: z.string().min(1).optional(),
  /** Tone represented by this choice, shown as a tone number and contour shape. */
  tone: ToneSchema.optional(),
});
export type ListenChoice = z.infer<typeof ListenChoiceSchema>;

/** Right answer for a prompt, and one written explanation for every wrong choice. */
export const ListenFeedbackSchema = z.object({
  /** Prompt audio id -> message shown when the learner picks the right choice. */
  right: z.record(AudioIdSchema, z.string().min(1)),
  /** One entry per (heard, chose) pair with different audio ids. */
  wrong: z.array(
    z.object({
      heard: AudioIdSchema,
      chose: AudioIdSchema,
      text: z.string().min(1),
    }),
  ),
});
export type ListenFeedback = z.infer<typeof ListenFeedbackSchema>;

export const ListenChooseStepSchema = z.object({
  type: z.literal("listen_choose"),
  /** Shown above the choices, e.g. "Listen. Tap the syllable you hear." */
  instruction: z.string().min(1).optional(),
  /**
   * Prompt audio id(s). An id listed several times is heard several times;
   * the pool is shuffled on every play, so repeated ids give a balanced mix.
   */
  prompt_audio: z.union([AudioIdSchema, z.array(AudioIdSchema).min(1)]),
  choices: z.array(ListenChoiceSchema).min(2),
  /** Number of rounds; defaults to the length of the prompt pool. */
  rounds: z.number().int().positive().optional(),
  /**
   * `always`: tone marks and colours are visible from the start.
   * `after_answer`: choices hide tone marks and colours until the learner answers,
   * then the marked syllable is revealed (ear-only exercise 1.11.2).
   * `never`: tone marks and colours are never shown.
   */
  colours: z.enum(["always", "after_answer", "never"]).optional(),
  ordered: z.boolean().optional(),
  feedback: ListenFeedbackSchema.optional(),
});

export const TraceStepSchema = z.object({
  type: z.literal("trace"),
  shape: TraceShapeSchema,
  audio: z.array(AudioIdSchema).min(1),
  /** Shown above the pad, e.g. "Trace the low line. Tap mǎ to hear it while you draw." */
  instruction: z.string().min(1).optional(),
  /** Small hint under the pad. */
  tip: z.string().min(1).optional(),
  feedback: z
    .object({
      right: z.string().min(1).optional(),
      wrong: z.string().min(1).optional(),
    })
    .optional(),
});

export const SpeakStepSchema = z.object({
  type: z.literal("speak"),
  item: ItemIdSchema,
  mode: SpeakModeSchema,
  max_tries: z.number().int().min(1).max(5).default(2),
  /** Shown above the pinyin, e.g. "Say mā. Keep it high and flat." */
  instruction: z.string().min(1).optional(),
  hint: z.string().min(1).optional(),
  /** Name of an effect the scene reacts with when the try passes, e.g. `open_gate`. */
  on_pass: z.string().min(1).optional(),
});

export const InputStepSchema = z.object({
  type: z.literal("input"),
  targets: z.array(AudioIdSchema).min(1),
  keys: z.array(z.string().min(1)).min(1).optional(),
});

export const BuildStepSchema = z.object({
  type: z.literal("build"),
  initials: z.array(z.string().min(1)).min(1),
  finals: z.array(z.string().min(1)).min(1),
  targets: z.array(AudioIdSchema).min(1),
});

export const SortCardSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).optional(),
  bin: z.string().min(1),
});

export const SortStepSchema = z.object({
  type: z.literal("sort"),
  cards: z.array(SortCardSchema).min(2),
  bins: z.array(z.object({ id: z.string().min(1), label: z.string().min(1) })).min(2),
});

export const TapStepSchema = z.object({
  type: z.literal("tap"),
  hotspots: z
    .array(z.object({ id: z.string().min(1), label: z.string().min(1).optional() }))
    .min(1),
  target: z.string().min(1),
  count: z.number().int().positive().optional(),
});

export const DragStepSchema = z.object({
  type: z.literal("drag"),
  element: z.string().min(1),
  goal: z.string().min(1),
});

/**
 * One review exercise: a full step of a type the review can run (listen and
 * choose, speak). Each exercise carries its own feedback, so the review needs
 * no separate content. Tracing was removed after player feedback.
 */
export const ReviewExerciseSchema = z.discriminatedUnion("type", [
  ListenChooseStepSchema,
  SpeakStepSchema,
]);
export type ReviewExercise = z.infer<typeof ReviewExerciseSchema>;

export const ReviewStepSchema = z.object({
  type: z.literal("review"),
  min: z.number().int().positive().default(4),
  max: z.number().int().positive().default(8),
  /** Exercise pool; the component runs up to `max` of them in a shuffled order. */
  exercises: z.array(ReviewExerciseSchema).min(1).optional(),
});

/** Short end-of-block card: one or two sentences that sum up what was learned. */
export const RecapStepSchema = z.object({
  type: z.literal("recap"),
  title: z.string().min(1).optional(),
  text: z.string().min(1),
  continue_label: z.string().min(1).optional(),
});

export const PassportStepSchema = z.object({
  type: z.literal("passport"),
  items: z.array(ItemIdSchema).min(1),
});

export const StepSchema = z.discriminatedUnion("type", [
  SayStepSchema,
  CalibrateStepSchema,
  ListenChooseStepSchema,
  TraceStepSchema,
  SpeakStepSchema,
  InputStepSchema,
  BuildStepSchema,
  SortStepSchema,
  TapStepSchema,
  DragStepSchema,
  ReviewStepSchema,
  PassportStepSchema,
  RecapStepSchema,
]);
export type Step = z.infer<typeof StepSchema>;
export type StepType = Step["type"];

/**
 * Step types the web client has a component for (see apps/web/src/steps/StepView.tsx).
 * The content validator rejects any other step type, so a lesson cannot ship
 * with a step that would fall back to the "not part of this slice yet" card.
 * Add a type here only together with its component.
 */
export const IMPLEMENTED_STEP_TYPES = [
  "say",
  "calibrate",
  "speak",
  "listen_choose",
  "review",
  "passport",
  "recap",
] as const;
export type ImplementedStepType = (typeof IMPLEMENTED_STEP_TYPES)[number];
export type SayStep = z.infer<typeof SayStepSchema>;
export type CalibrateStep = z.infer<typeof CalibrateStepSchema>;
export type ListenChooseStep = z.infer<typeof ListenChooseStepSchema>;
export type TraceStep = z.infer<typeof TraceStepSchema>;
export type SpeakStep = z.infer<typeof SpeakStepSchema>;
export type InputStep = z.infer<typeof InputStepSchema>;
export type BuildStep = z.infer<typeof BuildStepSchema>;
export type SortStep = z.infer<typeof SortStepSchema>;
export type TapStep = z.infer<typeof TapStepSchema>;
export type DragStep = z.infer<typeof DragStepSchema>;
export type ReviewStep = z.infer<typeof ReviewStepSchema>;
export type PassportStep = z.infer<typeof PassportStepSchema>;
export type RecapStep = z.infer<typeof RecapStepSchema>;

export const SceneSchema = z.object({
  id: SceneIdSchema,
  background: z.string().min(1),
  steps: z.array(StepSchema).min(1),
  next: SceneIdSchema.optional(),
});
export type Scene = z.infer<typeof SceneSchema>;

export const LessonSchema = z.object({
  lesson_id: LessonIdSchema,
  version: z.number().int().positive(),
  items: z.array(ItemSchema),
  scenes: z.array(SceneSchema).min(1),
});
export type Lesson = z.infer<typeof LessonSchema>;

/* ---------------------------------- Events --------------------------------- */

export const SkillSchema = z.enum(["listen", "speak", "write", "read"]);
export type Skill = z.infer<typeof SkillSchema>;

/** Silent rating: missed = again, second try = hard, first try = good. */
export const RatingSchema = z.enum(["again", "hard", "good"]);
export type Rating = z.infer<typeof RatingSchema>;

export const ReviewEventSchema = z.object({
  id: z.uuid(),
  kind: z.literal("review"),
  item_id: ItemIdSchema,
  skill: SkillSchema,
  rating: RatingSchema,
  occurred_at: z.iso.datetime(),
});
export type ReviewEvent = z.infer<typeof ReviewEventSchema>;

export const ProgressEventSchema = z.object({
  id: z.uuid(),
  kind: z.literal("progress"),
  lesson_id: LessonIdSchema,
  scene_id: SceneIdSchema,
  occurred_at: z.iso.datetime(),
});
export type ProgressEvent = z.infer<typeof ProgressEventSchema>;

export const EventSchema = z.discriminatedUnion("kind", [ReviewEventSchema, ProgressEventSchema]);
export type Event = z.infer<typeof EventSchema>;

/** Batch accepted by `POST /api/events`. */
export const EventBatchSchema = z.object({
  events: z.array(EventSchema).min(1).max(500),
});
export type EventBatch = z.infer<typeof EventBatchSchema>;
