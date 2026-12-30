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
| 5 | M1.2 `say`, `trace`, `speak` steps and No mic | done |
| 6 | M1.3 Audio player and fetch script integration | done |
| 7 | M1.4 Pitch capture, calibration, tone 1 classifier | done |
| 8 | M1.5 IndexedDB progress and event log (optional) | partial |
| 9 | M1.6 `packages/srs` (optional) | not done (needs `ts-fsrs`, not pre-approved) |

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
- CI step downloading the audio from GitHub: confirmed green on the Phase 3 CI run (36 s, `fetch-audio` + `pnpm check`).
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

## Phase 5 — M1.2 `say`, `trace`, `speak` steps and No mic

**What was done**
- `apps/web/src/steps/SayStep.tsx`: speaker label (`tuantuan` → Tuántuan), text, optional Play button, Continue (`continue_label` or "Continue"). Never blocks.
- `apps/web/src/steps/TraceStep.tsx`: audio buttons showing the tone-marked pinyin (`ā ō ē`), an SVG trace pad with a dashed guide for the shape from JSON, pointer drawing (mouse, touch, stylus), and `traceMath.ts` (`evaluateTrace`) judging flat/rise/dip/fall geometrically. Shows "Nice and steady." or the `tip` from content; Continue is always available. No score.
- `apps/web/src/steps/SpeakStep.tsx`: big tone-coloured pinyin (tone mark stays visible), hint, "Tries left: n of 2", "Say it" / "Try again", **No mic** always visible. Two tries, then the story continues. `not_heard` does not consume a try and says it is not a mistake. Microphone errors (refused, no device, busy) show a plain message and No mic still works. Completing the step (pass, No mic or tries used up) triggers `on_pass` → `open_gate`.
- `apps/web/src/steps/CalibrateStep.tsx`: shows prompts, the privacy sentence ("Your voice is analysed on your device and never sent."), records, saves the calibrated range, Skip always available.
- `StepView.tsx` now maps `say`, `trace`, `speak`, `calibrate` to these components; other step types render a neutral "not part of this slice yet" card with Continue.
- `apps/web/src/steps/traceMath.test.ts` (4 tests) and `apps/web/src/steps/steps.render.test.tsx` (5 tests, `react-dom/server` renderToString of SceneEngine and each step, checking pinyin, buttons, No mic, privacy sentence).

**Why**
- M1.2 needs the three steps of scene 1.3 plus the always-available No mic path.

**How to test**
- `pnpm check` → 42 tests pass (5 render tests prove the first step, trace pad, speak step with No mic and calibrate step render from the real lesson JSON).
- Expected manual flow in `pnpm dev` (not clicked through by the agent): Continue → trace → draw → Continue → Say it or No mic → gate opens → "Scene 1.3 complete".

**What is untested**
- No real browser interaction (clicks, pointer drawing, SVG geometry in a real layout) was exercised; only server rendering and HTTP responses were checked.

**Assumptions / decisions**
- Trace judging is a simple geometric heuristic, never blocking, never scored.
- Tones 2–4 and modes `any`/`burst` are not assessed yet: any voice input passes (M3.3 covers the other tones). Scene 1.3 targets tone 1 only.

## Phase 6 — M1.3 Audio player and fetch script integration

**What was done**
- `apps/web/src/audio/player.ts`: resolves an audio id through `content/chapter-01/audio-manifest.json` to `/audio/zh/<file>`; one `HTMLAudioElement` at a time; slow playback `playbackRate = 0.7` with `preservesPitch = true`; `unlockAudio()` on the first pointer down in `App.tsx` (iOS requirement); reports missing/failed audio via `onError`.
- `scripts/fetch-audio.mjs` run locally: `Saved 74 files. Still to record: ni3_hao3, bu2_qu4, da4_gou3`. Files land in `apps/web/public/audio/zh/` (gitignored) and Vite copies them to `dist/audio/zh/` on build (74 files confirmed in `dist`).
- `a3` and `o4` checked: both downloaded (`a3.mp3` 10,330 bytes, `o4.mp3` 8,026 bytes), both start with an `ID3` tag (MP3), `a1.m4a` starts with `ftypM4A`; all three served with HTTP 200 by `pnpm dev`.

**Why**
- M1.3: audio playback for the trace and say steps, and confirm the two gap-filling files exist.

**How to test**
- `node scripts/fetch-audio.mjs` then `pnpm check` (content check verifies the 74 files).
- `pnpm dev`, click `ā` in the trace step and hear `a1.m4a`.

**What is untested**
- No sound was actually listened to, and iOS audio unlock was not tested on a device.
- Slow playback (0.7) is implemented in the player but no scene 1.3 control uses it yet.

**Assumptions / decisions**
- Audio URLs are root-relative `/audio/zh/<file>`; if the app is later served under a sub-path this needs a base prefix.
- Missing audio files in dev fall back to `index.html` (Vite SPA fallback), so the player reports a decode error instead of a 404.

## Phase 7 — M1.4 Pitch capture, calibration, tone 1 classifier

**What was done** (pure logic committed first as `feat(voice): ...`, wiring in the next commit)
- `packages/voice/src/config.ts`: **all tunable thresholds in one place** (`VOICE_CONFIG`): frame size 1024, capture 1500 ms, min clarity 0.85, min RMS 0.01, pitch range 70–500 Hz, min 12 voiced frames / 250 ms, calibration percentiles 0.1/0.9, tone 1: max range 3 semitones, max drift 1.5 semitones, min position in range 0.45.
- `packages/voice/src/pitch.ts`: `extractPitchFrames` (pitchy `PitchDetector`, one frame per 1024-sample window, Hz + clarity + RMS) and `rms`. Pure, works in Node and browser.
- `packages/voice/src/tone.ts`: `hzToSemitone`, `voicedSamples`, `summarizeContour` (median, range, drift first/last third, slope), `calibrateRange` (percentiles), `positionInRange`, `classifyTone` (tone 1: flat = small range and drift; `too_low` when a calibrated range exists and the median sits below 45% of it; `not_heard` for silence or <250 ms). Other tones throw `RangeError` (not implemented yet).
- `packages/voice/src/pitch.test.ts` (4 tests, synthetic sine/silence through pitchy) and `tone.test.ts` (12 tests: flat pass, rise/fall/wobble adjust, not heard, calibrated range too low, custom thresholds, unsupported tone).
- Web capture: `apps/web/public/pitch-worklet.js` (AudioWorklet posting raw Float32 chunks) + `apps/web/src/audio/capture.ts` (`getUserMedia` with `echoCancellation`, `noiseSuppression`, `autoGainControl` all false; AudioWorklet; collects `VOICE_CONFIG.captureMs`; stops tracks and closes the context; plain-language `MicrophoneError` messages).
- `apps/web/src/audio/speakAnalysis.ts` (frames → voiced → `classifyTone`), `calibration.ts` (calibrated range in `localStorage` under `hsk-journey:voice:v1`), wired into `SpeakStep` and `CalibrateStep`.

**Why**
- M1.4: real on-device tone 1 detection, calibration and the pitch pipeline, with the analysis kept pure and tested.

**How to test**
- `pnpm check` → 16 voice tests pass (plus 5 render tests and 4 trace tests).
- On a machine with a microphone: `pnpm dev`, get to the speak step, click "Say it", allow the microphone, hold a steady high "ā" → "High and flat: that is tone 1." → Continue → gate opens. Say a rising or falling "á/à" twice → story continues. Click "No mic" → gate opens immediately.

**What is untested**
- **Real microphone behaviour on a device was not tested at all** (no browser automation, no phone, no audio input in this environment). Thresholds are educated starting values from TECH_SPEC section 8 and are very likely to need tuning with real beginners (M5.1).
- `AudioWorklet` loading and `getUserMedia` permission flow were not exercised; only TypeScript, build, and the pure functions were verified.
- Calibration UI (`CalibrateStep`) is registered but scene 1.3 has no `calibrate` step in `lesson-01.json`, so it is unreachable from the current content; the classifier works without a calibrated range (contour only).

**Assumptions / decisions**
- Tone 1 "upper part of range" can only be checked when a calibrated range exists; without calibration only flatness and duration are checked.
- `not_heard` never consumes a try; only `adjust` verdicts do.
- Creaky voice / tone 3 specifics are out of scope for tone 1 (M3.3).

## Phase 8 — M1.5 IndexedDB progress and event log (partial)

**What was done**
- `apps/web/src/storage/idb.ts`: tiny promise wrapper over IndexedDB (database `hsk-journey`, version 1, stores `events` keyed by uuid and `kv`). No dependency added.
- `apps/web/src/storage/events.ts`: `ratingForSpeakTry` (missed = again, second-try pass = hard, first-try pass = good), `makeReviewEvent`, `makeProgressEvent` (validated with the shared Zod schemas, uuid + ISO time), `appendEvent` / `appendEventSafe` (best effort, never blocks) and `readEventLog` (sorted oldest first).
- Wiring: `SpeakStep` appends a `speak` review event when a try passes (good/hard) or when the tries are used up (again); **"not heard" and "No mic" append nothing** (TECH_SPEC section 6). `SceneEngine` appends a `progress` event when a scene finishes.
- `apps/web/src/storage/events.test.ts`: 4 tests (rating mapping, review event shape/uuid/ISO time, progress event shape, unique ids).

**Why**
- M1.5 asks for local progress and an append-only event log that can sync later (offline-safe, UUID idempotent).

**How to test**
- `pnpm check` → 46 tests pass.
- In a browser: DevTools → Application → IndexedDB → `hsk-journey` → `events` after finishing the speak step and the scene (not verified by the agent; no browser automation available).

**What is untested**
- The IndexedDB calls themselves (`open`, `put`, `getAll`) were never executed: Node has no IndexedDB and no browser was driven. Only the pure event factories and the rating mapping are tested.
- `readEventLog` is not used by the UI yet (no sync, no practice hub).

**Why partial**
- The resume cursor still lives in `localStorage` (Phase 4 code, tested); moving it into IndexedDB was left out to avoid destabilising the verified engine without a browser to test it.

## Post-run fixes (after review, 2026-12-30)

**Fix 1 — gate barrier attached and fully visible (`fix(web): hinge the gate barrier on its post and keep it inside the viewBox`)**
- The gate is now an inline SVG with a fixed `viewBox="0 0 300 200"` (`apps/web/src/engine/SceneBackdrop.tsx`), so it scales with the container width instead of using percentage positioning.
- Barrier arm is a rect hinged on the left post at `(66, 136)` (`gateGeometry.ts` constants), closed it reaches the right post at `x = 228`; open it rotates `-50deg` around the hinge with `transform-box: view-box`. The CSS no longer positions the barrier with `left/right: 22%`, so it can't detach from the post; the arm stays inside the viewBox at every width, so `overflow: hidden` cannot clip it at phone width.
- Tests: `gateGeometry.test.ts` (3 tests: hinge on the left post, closed arm reaches the right post, closed and open arm corners inside the viewBox) and `SceneBackdrop.test.tsx` (3 tests: SVG markup closed, `data-open="true"` with `open_gate`, plain backdrop for other backgrounds).

**Fix 2 — "No mic" hidden once the step is resolved (`fix(web): record speak review events at verdict time and hide No mic once resolved`)**
- `speakFlow.ts` `shouldShowNoMic(phase)` returns false for `passed` and `exhausted`; the button is only rendered while the step is unresolved (idle, recording, checking, adjust, mic error).
- Tested in `speakFlow.test.ts` (phase list filtered).

**Fix 3 — review event recorded at verdict time**
- `speakFlow.ts` `decideSpeakOutcome(verdict, triesUsedBefore, maxTries)` decides phase, tries used and the rating to record immediately: pass on first try → `good`, pass after one miss → `hard`, last try missed → `again` (recorded at that verdict), `not_heard` → no rating and no try consumed, intermediate miss → no rating yet.
- `SpeakStep.tsx` appends the event as soon as the verdict is known (before Continue), and `finish()` no longer records anything, so clicking Continue or reloading cannot duplicate or lose it. "No mic" still records nothing.
- Tests: `speakFlow.test.ts` (6 tests: all verdict/try combinations and the No mic visibility list).

**Verification after fixes:** `pnpm check` → 58 tests pass (was 46: +3 gate geometry, +3 backdrop render, +6 speak flow); `pnpm build` → succeeds (103.79 kB gzip JS). Not verified in a real browser: visual gate rendering at phone width and the click flow (no browser automation available); the geometry is checked numerically against the viewBox.

**Fix 4 — low flat hum (100 Hz) passes tone 1 without calibration:** thresholds unchanged; fixed by adding calibration scene 1.2 (approved and implemented below).

## Calibration scene 1.2 — approved and implemented

**What was done**
- `content/chapter-01/lesson-01.json`: added scene `1.2` (`background: "arrivals_hall"`) before `1.3`, `next: "1.3"`. Learner-facing text is taken verbatim from `docs/script/chapter-01.md` §1.2:
  - `say` (tuantuan): "Say aaa normally, then a bit higher, then a bit lower."
  - `calibrate` prompts: "Say aaa normally", "then a bit higher", "then a bit lower".
  - The privacy sentence "Your voice is analysed on your device and never sent." was already rendered by `CalibrateStep` before the Start button (so before the permission prompt). No new audio, no Chinese content added.
- `CalibrateStep.tsx`: one short take per prompt (`VOICE_CONFIG.captureMs` each). Each take is pitch-analysed; a silent/too-short take (fewer than `minVoicedFrames`) shows "I could not hear enough voice. Try again, or skip." and keeps the same prompt — retry never blocks. After the last successful take, all voiced samples are combined (`combineVoicedSamples`) and `calibrateRange` is saved via `savePitchRange`. The button reads "Start calibration" → "Record" → "Try again" on error; "Skip" is always visible.
- Skip calls `clearPitchRange()` then completes the step: no range is saved, the classifier keeps the contour-only check, and the tone step never asks again.
- `SceneEngine.tsx`: a "Restart lesson" button (in the scene header, always visible, and on the scene-complete card) clears the cursor, clears the calibrated range and returns to the first scene (1.2), so calibration can be redone.
- `progress.ts`: resume key bumped from `hsk-journey:progress:v1` to `hsk-journey:progress:v2`. A 1.3 cursor saved under v1 is ignored, so the app opens on scene 1.2 instead of jumping to 1.3.
- `packages/voice/src/tone.ts`: added `combineVoicedSamples(takes)` (pure flatten, exported). **No voice threshold changed** (`VOICE_CONFIG` untouched).

**How to test**
- `pnpm check` → 66 tests pass, content check reports `1 lesson(s), 2 scene(s)`.
- `pnpm build` → succeeds (104.04 kB gzip JS).
- Manual (`pnpm dev`): app opens on scene 1.2 (Tuántuan line → Continue → calibrate step with three prompts and the privacy sentence). Record three takes; leave one silent to see the retry message; click Skip to get the contour-only path; then go through 1.3 and use "Restart lesson" to come back to 1.2.

**Tests added**
- `packages/voice/src/pitch.test.ts`: a 100 Hz sine through `extractPitchFrames` → `voicedSamples` → `classifyTone` gives `adjust` / `too_low` with a calibrated range (150–300 Hz), and still `pass` without a range (documents the contour-only limitation).
- `packages/voice/src/tone.test.ts`: `combineVoicedSamples` + `calibrateRange` across three takes (normal 7, higher 12, lower 4 semitones → range 4–12).
- `apps/web/src/audio/calibration.test.ts` (3 tests): save/load, clear, corrupt/incomplete values ignored.
- `apps/web/src/engine/progress.test.ts` (+1 test): a v1 cursor at 1.3 is ignored; the lesson with scene 1.2 opens at 1.2.
- `apps/web/src/steps/steps.render.test.tsx` (+1 test, updated 2): SceneEngine starts on scene 1.2 with the script text and a "Restart lesson" button; CalibrateStep renders the three prompts, privacy sentence, "Take 1 of 3", "Start calibration" and "Skip", including when built from the real lesson JSON.

**What is untested**
- Real microphone calibration takes (3 recordings), the retry-on-silence path and the Skip/clear-range path were not exercised in a browser; the take loop lives in the component and is only covered by server rendering plus the pure range tests.
- "Restart lesson" click behaviour was not clicked in a browser (render test checks the button exists; cursor/range clearing functions are unit-tested separately).

**Decisions to confirm**
- Skip clears any previously saved calibrated range (skipped = contour-only). "Restart lesson" also clears the calibrated range so calibration is redone.
- Progress key is now `hsk-journey:progress:v2`; the old v1 cursor is intentionally ignored.

## Follow-up (2026-12-30): calibration asked once + interactive gate animation

**1. Calibration is asked only once, at first start**
- `apps/web/src/audio/calibration.ts`: calibration state (`unresolved` / `completed` / `skipped`) stored under `hsk-journey:calibration:v1`, plus `isCalibrationResolved`, `completeCalibration`, `skipCalibration`, `resetCalibration` (reusable for a future "Recalibrate" setting; no settings screen yet).
- `apps/web/src/engine/calibrationGate.ts`: `applyCalibrationGate(lesson, cursor, resolved)` keeps the player on the calibration scene while unresolved and skips calibration scenes once resolved. Scene 1.2 stays in `content/chapter-01/lesson-01.json`.
- `SceneEngine.tsx`: uses the gate for the initial cursor, every render and scene transitions. "Restart lesson" clears only the cursor and gate animation, never the range or calibration state. Dev-only "Reset calibration" button (`import.meta.env.DEV`) resets calibration and returns to scene 1.2; it is stripped from the production bundle (checked: 0 occurrences in `dist/assets/*.js`).
- `CalibrateStep.tsx` calls `completeCalibration(range)` on success and `skipCalibration()` on Skip.

**2. Interactive car + barrier in scene 1.3 (early polish exception, noted in `docs/DECISIONS.md`)**
- `gateAnimation.ts`: pure state machine `arriving → waiting → (not_yet → waiting | opening → departed)` with timings (arrival 900 ms, not_yet 700 ms, opening 1700 ms) and zero durations for reduced motion.
- `SceneBackdrop.tsx`: inline SVG (300×200 viewBox) with gate posts, hinged barrier arm, signal light and an original car; `data-phase` drives CSS animations in `base.css`. Car arrives, waits, nudges on a miss, drives off through the open barrier on pass/No mic/exhausted. Light red → amber on miss → green when opening.
- `SceneEngine.tsx`: `StepSignal` (`pass` / `miss` / `open_anyway`) emitted by `SpeakStep` at verdict time (via `speakFlow.ts` decision); `playBeep()` (Web Audio 880 Hz sine, `audio/beep.ts`) on pass only. Barrier opens only at pass / No mic / second miss; the scene-complete card waits while `opening` ("The barrier is opening…" interim card, input not blocked); `prefers-reduced-motion` is respected via `usePrefersReducedMotion` + zero timers + CSS media query.
- `progress.ts`: cursor also stores the finished-scene `effect`, so a reload after completion keeps the gate open and the car gone.
- `base.css`: `.scene-header` now wraps so the phone-width layout no longer overflows (found by a real 375 px screenshot: header buttons were pushing the page wider than the viewport; fixed, re-measured `scrollWidth 375`).

**Verification (real browser this time)**
- `pnpm check`: **96 tests pass** (was 66: +5 calibration state, +8 calibration gate, +6 gate animation, +2 beep, +6 scene/gate render states, +1 progress effect, updated speak flow signals, +2 geometry/car). `pnpm build` OK (105.44 kB gzip JS; "Reset calibration" absent from the bundle).
- Headless Edge (installed on the machine, no new dependency) driven over CDP at 375×800 against `pnpm dev`:
  - First start: scene 1.2 say step, no horizontal overflow (`scrollWidth - innerWidth = 0`); Continue → calibrate step with 3 prompts, privacy sentence, "Take 1 of 3", Start calibration/Skip.
  - Fake microphone (steady 220 Hz WAV, `--use-fake-device-for-media-stream`): three takes recorded through the real `getUserMedia` + AudioWorklet + pitchy pipeline → "Saved your comfortable range.", `calibration = "completed"`, range saved (`low ≈ high ≈ 13.65` st, constant pitch); Continue → scene 1.3, car parked at closed barrier.
  - Speak "Say it" with the steady 220 Hz input → "High and flat: that is tone 1.", tries 2 of 2, **No mic hidden**, gate phase `opening` at the verdict, then `departed`; Continue → complete card. An AudioContext counter showed one extra context for the beep on pass (not on miss/exhausted).
  - Wrong tone (rising sweep WAV, calibration skipped): 1st try → "Hold the note…", tries 1 of 2, phase `not_yet` (amber light, barrier closed), Try again + No mic shown; after ~0.7 s back to `waiting`; 2nd try → "No worries, the story continues.", tries 0 of 2, phase `opening` → `departed`, Continue → complete card.
  - Reload after completion: stays on "Scene 1.3 complete" with `data-phase="departed"`, `data-open="true"`.
  - "Restart lesson" with skipped calibration → scene 1.3 (not 1.2), calibration still `skipped`; dev "Reset calibration" → scene 1.2, calibration cleared.
  - Visual screenshots inspected for: first start (375 px, no overflow), scene 1.3 waiting (car parked left of the closed barrier, barrier attached to left post), pass verdict (barrier lifting, green light), wrong tone (amber light, closed), complete (barrier open, car gone).

**What was still not verified**
- Real human voice recordings and real phones (iPhone Safari, Android Chrome): the fake microphone is a synthetic sine, so thresholds on real voices and iOS audio unlock remain untested.
- The beep was not heard: verified only by code path, unit test and AudioContext creation count.
- `prefers-reduced-motion` was not emulated in the browser (covered by unit tests on durations/reducer and the CSS media query only).
- A trusted click on "Say it" was needed for the first microphone capture; real users click natively, so this is a harness detail.

## Decisions to confirm
- **Voice thresholds** in `packages/voice/src/config.ts` are starting values; tune with real recordings before beta (M5.1).
- **Other tones**: `speak` steps in `tone` mode for tones 2–4, and modes `any`/`burst`, accept any voice input for now (no assessment). Documented in code and here; real tone 2–4 analysis is M3.3.
- **Calibration scene 1.2** is in the content (three takes) and is shown only on first start. Completing or skipping persists a calibration state; after that, scene 1.2 is never shown again (reload, "Restart lesson"). Skipping clears any saved range and leaves the contour-only check. "Restart lesson" clears only the cursor, never the range or the state. The dev-only "Reset calibration" button clears both and returns to 1.2; a real "Recalibrate" setting comes later (see `docs/DECISIONS.md`).
- **Gate and car animation** (scene 1.3) is an approved early polish exception, isolated in `SceneBackdrop` + `gateAnimation.ts`; see `docs/DECISIONS.md`.
- **Gate behaviour**: the gate opens whenever the speak step completes (pass, No mic, or after two tries). The pass message differs; nothing blocks.
- **Resume storage** stays `localStorage` (`hsk-journey:progress:v2`; v1 cursors at 1.3 are ignored on purpose); the event log uses IndexedDB (`hsk-journey` / `events`). Moving the cursor and the calibrated range to IndexedDB is left for M1.5 completion.
- **Markdown excluded from Prettier** (carried from M0.1); night report and docs are not auto-formatted.
- **Extra dependencies used**: none beyond the pre-approved list (react, react-dom, vite, @vitejs/plugin-react, zod, pitchy, vitest and their types). No `ts-fsrs` yet, so M1.6 was not started.

## How to run the app on Windows

```powershell
cd C:\Users\PC\Desktop\startup\chinese_engine
git switch draft/m1-slice
pnpm install
node scripts/fetch-audio.mjs   # downloads the 74 audio files (gitignored)
pnpm dev                       # then open http://localhost:5173
```

Other useful commands (same folder):

```powershell
pnpm check     # lint + format + typecheck + scripts typecheck + tests + content/audio check
pnpm build     # production build of apps/web into apps/web/dist
pnpm test      # vitest only
```

Note: `pnpm check` needs the audio files present (`node scripts/fetch-audio.mjs` first).

## Manual test checklist

Run with `pnpm dev` on `http://localhost:5173` (Chrome or Edge recommended; microphone needs `localhost` or https):

1. The app opens on **Scene 1.2**: Tuántuan says "Say aaa normally, then a bit higher, then a bit lower." Click **Continue**.
2. Calibrate step shows the three prompts, "Take 1 of 3: Say aaa normally", the privacy sentence "Your voice is analysed on your device and never sent." and the buttons **Start calibration** / **Skip**.
3. Click **Start calibration**, allow the microphone, say "aaa" at a normal pitch → the step moves to "Take 2 of 3: then a bit higher". Say a higher "aaa" → "Take 3 of 3: then a bit lower". Say a lower "aaa" → "Saved your comfortable range." → **Continue**.
4. Retry path: start calibration and stay silent on take 1 → "I could not hear enough voice. Try again, or skip." and the same prompt stays; **Try again** works and **Skip** is still available. (To redo 1.2 later, use the dev-only **Reset calibration** button; **Restart lesson** keeps the calibration state and goes straight to 1.3.)
5. Skip path: click **Skip** → moves to 1.3; no calibrated range is stored and the tone step does not ask again. Reload and "Restart lesson" both keep 1.3 without 1.2.
6. Scene 1.3 opens on Tuántuan's line "High and flat, like that beep." with the security gate closed (barrier down, light red).
7. Click **Continue** → trace step shows three tone-coloured letters `ā ō ē` and a dashed horizontal guide.
8. Click `ā` → `a1.m4a` plays. Click `ō` → `o1.m4a` plays. Click `ē` → `e1.m4a` plays.
9. Draw a flat line across the pad with the mouse/finger → "Nice and steady." Draw a slanted or very short stroke → tip "e is said far back in the mouth, lips unrounded."; Continue is still available.
10. Click **Continue** → speak step shows a big red `ā`, hint "Hold the note. Don’t let it drop.", "Tries left: 2 of 2", **Say it** and **No mic**.
11. Click **No mic** → step completes, gate barrier rotates open and the light turns green, "Scene 1.3 complete". (No review event is recorded.)
12. Refresh the page mid-scene → it resumes at the same step (localStorage cursor, key `hsk-journey:progress:v2`).
13. Click **Say it**, allow the microphone, hold a steady high "ā" for about a second → "High and flat: that is tone 1." → **Continue** → gate opens. With a calibrated range from step 3, a low 100 Hz hum should be rejected ("Hold the note…", tries 1 of 2) instead of passing.
14. Click **Restart lesson**, go back through 1.2 (or Skip), reach the speak step again, click **Say it** and say a clearly rising or falling "á/à" → "Hold the note. Don’t let it drop." and "Tries left: 1 of 2". Do it again → "No worries, the story continues." → **Continue** → gate opens.
15. Stay silent after clicking **Say it** → "I did not hear you. That is not a mistake: try again, or use No mic." and tries stay at 2 of 2.
16. Refuse the microphone permission → a plain message, **No mic** still works.
17. DevTools → Application → IndexedDB → `hsk-journey` → `events`: review and progress events appear after steps 11/13/14.
18. Gate check: resize the window to phone width (e.g. 375 px in DevTools device mode). The barrier stays attached to the left post when closed and open, and the opened barrier is fully visible (not clipped at the top).
19. After a pass or after the second miss, **No mic** is no longer shown (only Continue). The review event is already in IndexedDB at that moment: reload before clicking Continue and check the event is still there once.
20. A 1.3 cursor saved by the previous build (localStorage key `hsk-journey:progress:v1`) must be ignored: the app opens on 1.2 on first start. **Restart lesson** keeps the calibration state (scene 1.2 is not shown again); the dev-only **Reset calibration** button brings you back to 1.2 and clears the range.
21. Gate animation: when 1.3 starts the car drives up to the closed barrier (red light) and waits. Wrong tone → amber light and a small car nudge, barrier stays closed. Correct tone → beep, green light, barrier lifts, car drives away. "No mic" or second miss → barrier opens and the car leaves without a beep. Reload after completion → gate open, car gone, complete card.

## Known bugs and limitations
- **Real human voice and real phones**: the browser runs used a synthetic sine fake microphone in headless Edge at 375 px; thresholds on real voices, iPhone Safari, Android Chrome and iOS audio unlock are still untested.
- **Beep not heard**: the Web Audio beep is covered by unit tests and an AudioContext creation count, not by listening.
- **`prefers-reduced-motion` not emulated in the browser**: covered by unit tests and the CSS media query only.
- **Tone thresholds are unvalidated**: `VOICE_CONFIG.tone1` values (3 st range, 1.5 st drift, 250 ms) are educated guesses; real voices may be rejected or accepted wrongly.
- **Tones 2–4 and `any`/`burst` modes accept any voice** (no assessment yet).
- **Contour-only when calibration is skipped**: a low flat hum (e.g. 100 Hz) still passes tone 1 if the player skipped scene 1.2 or calibration is unavailable (no microphone); with a calibrated range it is rejected as `too_low` (tested with a 100 Hz sine).
- **Missing audio in dev returns `index.html`** (Vite SPA fallback), surfacing as a generic audio error rather than a 404.
- **Resume cursor, calibrated range and calibration state in `localStorage`**, not IndexedDB yet (M1.5 partial).
- **Bundle**: 105.44 kB gzip JS (budget 250 kB), includes React and Zod.
- **Node 24 + pnpm 12 + TypeScript 6.0.3** pinned; `typescript-eslint` 8.79 does not support TypeScript 7 yet.

## Next steps
- M1.5 completion: move the resume cursor and calibrated range into IndexedDB, read the event log in the UI, prepare sync payloads (`EventBatchSchema`).
- M3.2: remaining lesson 1 scenes 1.1 and 1.4–1.10 content from the script (only 1.2 and 1.3 exist in `lesson-01.json` so far).
- M1.6 `packages/srs`: needs `ts-fsrs` dependency approval; then events → FSRS cards with tests.
- M3.3: tone 2, 3, 4 and neutral analysis in `packages/voice` (same `classifyTone` entry point, new branches and thresholds in `config.ts`).
- M1.2/M1.3 follow-ups: M1.5 event wiring done; audio slow-playback control when content asks for it; real-phone tests (iPhone Safari and Android Chrome) for audio unlock and microphone.
- Tune `VOICE_CONFIG` with real beginner recordings (M5.1) before relying on the verdicts.
