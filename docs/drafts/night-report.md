# Night run report — scene 1.3 slice (`draft/m1-slice`)

Date: 2026-12-30 (night run, Dev B / Noah, agent WorkBuddy AI).
Branch: `draft/m1-slice`, created from `main` at `fd7902d` (M0.1 was already merged, so no need to branch from the M0.1 branch).
Goal: scene 1.3 of lesson 1 playable locally with `pnpm dev`: audio playback, trace step, speak step with on-device tone 1 detection, two tries, "No mic" button, gate opens.

## Phase status

| Phase | Task | Status |
| --- | --- | --- |
| 1 | M0.3 React + Vite shell, theme tokens, tone colours | done |
| 2 | M0.4 Zod schemas for lessons, items, events | done |
| 3 | M0.5 Content validator and audio check in `pnpm check` and CI | not started |
| 4 | M1.1 Data-driven scene engine | not started |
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

## Decisions to confirm
- (none yet beyond the assumptions above)

## Known bugs
- None so far.

## Next steps
- Phase 3: content validator and audio check in `pnpm check` and CI.
