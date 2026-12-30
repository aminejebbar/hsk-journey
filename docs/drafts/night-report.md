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

## Decisions to confirm
- **Voice thresholds** in `packages/voice/src/config.ts` are starting values; tune with real recordings before beta (M5.1).
- **Other tones**: `speak` steps in `tone` mode for tones 2–4, and modes `any`/`burst`, accept any voice input for now (no assessment). Documented in code and here; real tone 2–4 analysis is M3.3.
- **Calibration step** exists as a component but no scene uses it yet (content has no `calibrate` step). Either add it to lesson 1.2 content later or leave it optional.
- **Gate behaviour**: the gate opens whenever the speak step completes (pass, No mic, or after two tries). The pass message differs; nothing blocks.
- **Resume storage** stays `localStorage` (`hsk-journey:progress:v1`); the new event log uses IndexedDB (`hsk-journey` / `events`). Moving the cursor to IndexedDB is left for M1.5 completion.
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

1. Scene 1.3 opens on Tuántuan's line "High and flat, like that beep." with the security gate closed (barrier down, light red).
2. Click **Continue** → trace step shows three tone-coloured letters `ā ō ē` and a dashed horizontal guide.
3. Click `ā` → `a1.m4a` plays. Click `ō` → `o1.m4a` plays. Click `ē` → `e1.m4a` plays.
4. Draw a flat line across the pad with the mouse/finger → "Nice and steady." Draw a slanted or very short stroke → tip "e is said far back in the mouth, lips unrounded."; Continue is still available.
5. Click **Continue** → speak step shows a big red `ā`, hint "Hold the note. Don’t let it drop.", "Tries left: 2 of 2", **Say it** and **No mic**.
6. Click **No mic** → step completes, gate barrier rotates open and the light turns green, "Scene 1.3 complete". (No review event is recorded.)
7. Click **Restart scene** → back to step 1.
8. Refresh the page mid-scene → it resumes at the same step (localStorage cursor).
9. Click **Say it**, allow the microphone, hold a steady high "ā" for about a second → "High and flat: that is tone 1." → **Continue** → gate opens.
10. Click **Restart scene**, click **Say it** and say a clearly rising or falling "á/à" → "Hold the note. Don’t let it drop." and "Tries left: 1 of 2". Do it again → "No worries, the story continues." → **Continue** → gate opens.
11. Stay silent after clicking **Say it** → "I did not hear you. That is not a mistake: try again, or use No mic." and tries stay at 2 of 2.
12. Refuse the microphone permission → a plain message, **No mic** still works.
13. DevTools → Application → IndexedDB → `hsk-journey` → `events`: review and progress events appear after steps 6/9/10.

## Known bugs and limitations
- **Not exercised in a real browser by the agent**: clicks, pointer drawing, audio playback, microphone capture, IndexedDB and resume were only verified by unit tests, server-side rendering, build and HTTP probes. Bugs may remain in real interaction.
- **Tone thresholds are unvalidated**: `VOICE_CONFIG.tone1` values (3 st range, 1.5 st drift, 250 ms) are educated guesses; real voices may be rejected or accepted wrongly.
- **Tones 2–4 and `any`/`burst` modes accept any voice** (no assessment yet).
- **Calibration step unreachable** from current content (no `calibrate` step in `lesson-01.json`).
- **Missing audio in dev returns `index.html`** (Vite SPA fallback), surfacing as a generic audio error rather than a 404.
- **Resume cursor in `localStorage`**, not IndexedDB yet (M1.5 partial).
- **Bundle**: 103.55 kB gzip JS (budget 250 kB), includes React and Zod.
- **Node 24 + pnpm 12 + TypeScript 6.0.3** pinned; `typescript-eslint` 8.79 does not support TypeScript 7 yet.

## Next steps
- M1.5 completion: move the resume cursor and calibrated range into IndexedDB, read the event log in the UI, prepare sync payloads (`EventBatchSchema`).
- M1.6 `packages/srs`: needs `ts-fsrs` dependency approval; then events → FSRS cards with tests.
- M3.3: tone 2, 3, 4 and neutral analysis in `packages/voice` (same `classifyTone` entry point, new branches and thresholds in `config.ts`).
- M1.2/M1.3 follow-ups: M1.5 event wiring done; audio slow-playback control when content asks for it; real-phone tests (iPhone Safari and Android Chrome) for audio unlock and microphone.
- Tune `VOICE_CONFIG` with real beginner recordings (M5.1) before relying on the verdicts.
