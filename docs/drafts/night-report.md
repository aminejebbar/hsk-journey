# Night run report — scene 1.3 slice (`draft/m1-slice`)

Date: 2026-12-30 (night run, Dev B / Noah, agent WorkBuddy AI).
Branch: `draft/m1-slice`, created from `main` at `fd7902d` (M0.1 was already merged, so no need to branch from the M0.1 branch).
Goal: scene 1.3 of lesson 1 playable locally with `pnpm dev`: audio playback, trace step, speak step with on-device tone 1 detection, two tries, "No mic" button, gate opens.

## Phase status

| Phase | Task | Status |
| --- | --- | --- |
| 1 | M0.3 React + Vite shell, theme tokens, tone colours | done |
| 2 | M0.4 Zod schemas for lessons, items, events | done |
| 3 | M0.5 Content validator and audio check in `pnpm check` and CI | done |
| 4 | M1.1 Data-driven scene engine | done |
| 5 | M1.2 `say`, `trace`, `speak` steps and No mic | not started |
| 6 | M1.3 Audio player and fetch script integration | not started |
| 7 | M1.4 Pitch capture, calibration, tone 1 classifier | not started |
| 8 | M1.5 IndexedDB progress and event log (optional) | not started |
| 9 | M1.6 `packages/srs` (optional) | not started |

## Phase 1 — M0.3 React + Vite shell, theme tokens, tone colours

**What was done**
- `apps/web` turned into a real Vite + React 19 app: `index.html`, `vite.config.ts`, `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`.
- `src/styles/tokens.css`: all colours, spacing, radii, typography and layout widths as CSS custom properties, with a dark-mode override. Tone colours from the script: 1 `#E53935`, 2 `#FB8C00`, 3 `#43A047`, 4 `#1E88E5`, neutral `#8E8E8E`.
- `src/styles/base.css`: minimal reset and shared classes (`.card`, `.button`, `.app-shell`, ...), all values taken from tokens.
- `App.tsx` for now is a placeholder shell showing the title and the tone legend (the scene UI comes in later phases).
- Root scripts `dev` and `build` filter to `@hsk-journey/web`; `apps/web` has `dev`, `build`, `preview`, `typecheck`.
- Dependencies added (all pre-approved): `react`, `react-dom`, `vite`, `@vitejs/plugin-react`, `@types/react`, `@types/react-dom`.

**Why**
- M0.3 is the base every later phase renders into; tokens keep the M8 visual overhaul to one file.

**How to test**
- `pnpm check` → lint, format, typecheck, test (no tests yet) pass.
- `pnpm build` → Vite build succeeds (JS bundle 68.81 kB gzip, under the 250 kB budget).
- `pnpm dev` → `http://localhost:5173` returns 200 and serves `src/main.tsx`; page shows the title and the five tone samples.

**What is untested**
- No browser was driven (no click-through, no visual check in a real browser); only HTTP responses from the dev server and the production build were checked.

**Assumptions / decisions**
- Dark mode tokens added even though not required (reversible, pure tokens).
- Tone legend is a placeholder; it will be replaced by the scene UI.

## Phase 2 — M0.4 Zod schemas for lessons, items, events

**What was done**
- `packages/shared/src/schemas.ts`: Zod 4 schemas for items, all twelve step types (`say`, `calibrate`, `listen_choose`, `trace`, `speak`, `input`, `build`, `sort`, `tap`, `drag`, `review`, `passport`), scenes, lessons, and sync events (`review` / `progress`, batch capped at 500). Unknown step types fail validation.
- `packages/shared/src/index.ts` re-exports everything; `packages/shared/package.json` exposes `exports: { ".": "./src/index.ts" }` so apps and scripts import the TypeScript source directly (Vite, tsc and Node 24 all handle it).
- `tsconfig.base.json`: `allowImportingTsExtensions` enabled so relative imports can carry `.ts` (needed by Node 24 native TypeScript for the validator script).
- `packages/shared/src/schemas.test.ts`: 7 tests (valid lesson, `max_tries` default, unknown step type rejected, bad tone/scene id rejected, event batch accepted, bad rating/uuid/timestamp rejected, empty batch rejected).

**Why**
- The same schemas validate content in CI, guard API input later, and type the client.

**How to test**
- `pnpm check` → 7 tests pass.
- `node --input-type=module -e "import {readFileSync} from 'node:fs'; import {LessonSchema} from './packages/shared/src/index.ts'; console.log(LessonSchema.parse(JSON.parse(readFileSync('content/chapter-01/lesson-01.json','utf8'))).lesson_id)"` → prints `hsk1-l01` (the real lesson validates).

**What is untested**
- API-side parsing (no API yet).

**Assumptions / decisions**
- `tone` on an item is optional (words may carry several tones); `pinyin` and `spoken` stay required.
- Extra unknown keys on steps are stripped by Zod rather than rejected; only an unknown `type` fails. Tighten later if content authors want strictness.

## Phase 3 — M0.5 Content validator and audio check in `pnpm check` and CI

**What was done**
- `scripts/content-checks.ts`: pure checks — manifest structure (duplicate ids, file name matches id, url rules) and lesson cross-references (duplicate item/scene ids, `speak.item` and `passport.items` exist, every item/step audio id is in the manifest and not `to_record`).
- `scripts/validate-content.ts` (run by `pnpm content:check` with Node 24 native TypeScript): parses every `content/chapter-*/lesson-*.json` with `LessonSchema`, runs the pure checks, and verifies every manifest entry that has a url has a non-empty file in `apps/web/public/audio/zh/`. Prints `Content OK: 1 lesson(s), 1 scene(s), 3 item(s); 74 audio file(s) present, 3 still to record.`
- `scripts/content-checks.test.ts`: 6 tests (manifest checks, lesson checks, missing manifest).
- Root `tsconfig.json` for `scripts/` + `typecheck:scripts` script; `pnpm check` is now `lint → format:check → typecheck → typecheck:scripts → test → content:check`.
- CI: added `node scripts/fetch-audio.mjs` before `pnpm check` (audio files are gitignored, so CI downloads them; 74 files, 3 `to_record`).

**Why**
- N8: an invalid lesson or a missing audio file must fail the build. Running the check in `pnpm check` and CI makes it impossible to merge broken content.

**How to test**
- `node scripts/fetch-audio.mjs` then `pnpm check` → `Content OK ...`.
- Negative test done: a temporary `lesson-99.json` with an unknown step type made `node scripts/validate-content.ts` exit 1 with the Zod discriminator error; file removed afterwards.

**What is untested**
- CI step downloading the audio from GitHub has not run yet at the time of writing (pushed right after this phase); to confirm in the Actions run.
- Audio files are only checked for presence and non-empty size, not for decodability.

**Assumptions / decisions**
- `to_record` manifest entries are allowed to have no file (they are the "still to record" list) but fail validation if a lesson references them.
- A missing audio file fails `content:check` with a hint to run `node scripts/fetch-audio.mjs`; a fresh clone must fetch audio before `pnpm check` passes.

## Phase 4 — M1.1 Data-driven scene engine

**What was done**
- `apps/web/src/content/lessons.ts`: loads `content/chapter-01/lesson-01.json` and parses it with `LessonSchema` at startup (content stays in JSON, never in components).
- `apps/web/src/engine/SceneEngine.tsx`: runs a lesson scene step by step from the JSON; on step completion it advances, moves to `scene.next` if that scene exists in the lesson, otherwise shows a "Scene 1.3 complete" card. Scene-level effects (`on_pass: "open_gate"`) are stored and passed to the backdrop.
- `apps/web/src/engine/progress.ts`: resume cursor (`lessonId`, `sceneId`, `stepIndex`) in `localStorage` under `hsk-journey:progress:v1`; falls back silently when storage is unavailable; "Restart scene" clears it.
- `apps/web/src/engine/SceneBackdrop.tsx`: CSS-only security gate (posts, barrier, light) driven by `background` and `effect` from the JSON.
- `apps/web/src/steps/StepView.tsx`: registry mapping step type → component; unknown/not-yet-implemented types render a "Continue" placeholder so nothing blocks.
- `apps/web/src/steps/PlaceholderSteps.tsx`: temporary `say`/`trace`/`speak` components for this phase only (replaced in Phase 5).
- `@hsk-journey/shared` added to `apps/web` as `workspace:*`; step types re-exported from shared so the web app never imports Zod directly.

**Why**
- M1.1 requires the engine to load JSON, run steps and resume; keeping a registry means new step types are one component each.

**How to test**
- `pnpm check` → 17 tests pass (adds 4 resume-cursor tests in `apps/web/src/engine/progress.test.ts`).
- `pnpm build` → succeeds (JS bundle 94.79 kB gzip, under 250 kB).
- Expected manual flow in `pnpm dev` (NOT clicked through by the agent): scene 1.3 walks say → trace → speak placeholders; "No mic" on the speak placeholder triggers `open_gate` and the gate barrier rotates open; refreshing mid-scene resumes at the same step.

**What is untested**
- No real browser automation was run (no Playwright browser installed, and adding it was not pre-approved). The dev server was only checked via HTTP in Phase 1; step transitions and resume were not clicked through in a live browser. Please run the manual checklist at the end of this report.

**Assumptions / decisions**
- Resume storage is `localStorage` for now; M1.5 (Phase 8) replaces it with IndexedDB if reached.
- Step types not in this slice (`listen_choose`, `input`, ...) render a neutral "not part of this slice yet" card with Continue instead of failing.

## Decisions to confirm
- (none yet beyond the assumptions above)

## Known bugs
- None so far.

## Next steps
- Phase 5: `say`, `trace`, `speak` steps and No mic.
