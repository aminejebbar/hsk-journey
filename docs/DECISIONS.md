# Decisions and open points

## Script issues to fix before building
| # | Scene | Problem | Proposed fix |
| --- | --- | --- | --- |
| S1 | 3.2 | `dè` is not a standard syllable, so the pair dè/tè cannot be recorded | Keep the three other pairs |
| S2 | 3.1 | `de, te, ne, le` have no tones, and only `tè` exists for "te" | Use `dā tā nā lā` |
| S3 | 4.1 | Audio list lacks bare `ai ei ao ou`; the chosen source only has `ei` in tone 4 | Use `ài èi ào òu` |
| S4 | 4.4 | `hǎo gǒu` is heard `háo gǒu` (two third tones), taught only in lesson 11 | Replace with `gǒu dà` |
| S5 | 5.3 | `不去` is heard `bú qù` | Show `bù qù`, play `bú qù`, add a short note |
| S6 | 5.2 | Cards need tones; `nü` has no first tone | Use `nǚ`, choose a tone for each card |
| S7 | 2.5 | `好` is used before lesson 4 teaches it | Keep as a preview; stamp it in lesson 4 |
| S8 | 2.5 | Tone analysis cannot recognise words | Tap the answer, then say it |
| S9 | 6.5 | "At least 3 speaking" conflicts with "No mic" | Use listening instead |
| S10 | audio table | Several syllables used in scenes are not listed | The audio manifest is now the reference |

## Audio gaps
The main source has no `a3` or `o4`, both needed in lesson 1. The second source has them. `你好`, `不去` and `大狗` have no word clip: record them.

## To confirm
| # | Question | Default used |
| --- | --- | --- |
| Q1 | Authentication and hosting plan | **Decided:** Clerk Hobby + Workers Free |
| Q2 | Project name and domain? | HSK Journey; domain to be bought on Cloudflare |
| Q3 | Interface language for explanations? | English, strings kept separate for translation |
| Q4 | MIT for code, CC BY-SA 4.0 for content? | Yes |
| Q5 | Is a native speaker available for recordings and review? | Not yet |
| Q6 | Must characters be handwritten from Chapter 3, or only recognised? | Recognised only |
| Q7 | GitHub handles and which AI agent each developer uses? | To fill in `docs/agents/` |

## Implementation decisions (night run, 2026-12-30)

### Calibration is asked once, at first start
- Scene 1.2 (calibration) stays in `content/chapter-01/lesson-01.json`; the scene engine decides whether to show it (`apps/web/src/engine/calibrationGate.ts`). Unresolved calibration sends the player to scene 1.2 on first start, even if an old cursor points further.
- A calibration state is persisted in `localStorage` (`hsk-journey:calibration:v1`): `unresolved` (first start), `completed` or `skipped`. Once completed or skipped, scene 1.2 is never shown again, including after reload and after "Restart lesson".
- "Restart lesson" clears only the scene cursor and the gate animation state; it does **not** clear the saved pitch range nor the calibration state.
- Skipping calibration clears any saved range: the tone-1 check then stays contour-only, and the tone step never asks again.
- There is **no settings screen yet**. The calibration module (`completeCalibration`, `skipCalibration`, `resetCalibration`, `loadCalibrationState`, `isCalibrationResolved`, `loadPitchRange`, `savePitchRange`) stays reusable for a later "Recalibrate" setting. A small "Reset calibration" button, visible only in dev builds (`import.meta.env.DEV`), calls `resetCalibration()` and returns to scene 1.2 for testing.
- The resume cursor key is `hsk-journey:progress:v2` and now also stores the finished-scene effect (`open_gate`) so a reload on a finished scene keeps the gate open.
- Voice thresholds are unchanged (`packages/voice/src/config.ts`).

### Car and barrier animation in scene 1.3 (early polish exception)
- The security gate of scene 1.3 is animated although UI polish is normally deferred to M8. A car drives up to the closed barrier when the scene starts and waits during the dialogue, trace and speak steps. A correct tone gives a short Web Audio beep, the light turns green, the barrier opens and the car drives away. A wrong tone only gives a small "not yet" reaction (amber light, gentle car nudge) and the barrier stays closed. "No mic" or two used tries opens the barrier and lets the car leave without a beep, so the player is never blocked.
- The barrier never opens before the verdict. The scene-complete card waits for the animation to finish; input is never blocked (Continue is accepted immediately, "Restart lesson" always works). With `prefers-reduced-motion: reduce` timers are zero and CSS animations are disabled, so states jump to their end.
- The animation is isolated in `apps/web/src/engine/SceneBackdrop.tsx` with `gateAnimation.ts`, `gateGeometry.ts` and CSS in `styles/base.css`: inline SVG and CSS only, original art, colours from theme tokens, beep generated with Web Audio (no audio file, no new dependency). It is driven by the scene `background` name (`security_gate`) and the step `on_pass` effect (`open_gate`) from the lesson JSON, so it can be replaced at M8 without touching the engine.
- This is an approved exception to "no UI polish before milestone M8" for the scene 1.3 slice. `docs/script/` was not edited.

## Lesson 1 playable (2026-12-30, PR: lesson content)

### Lesson 1 JSON built from the rewritten script
- `content/chapter-01/lesson-01.json` now follows `docs/script/chapter-01.md` (Lesson 1, script v2): 14 scenes (1.1–1.14), 70 steps, 10 items (`a1`, `o1`, `e1`, `ma1`–`ma5`, `ma1_ma5`, `ba4_ba5`). Version bumped to 2.
- Scene backgrounds follow the script settings: `arrivals_hall`, `security_gate` (1.4, gate opens on the assessed tone-1 pass), `passport_queue`, `low_barrier`, `passport_control`, `baggage_hall`, `baggage_carousel`, `phone_by_exit`, `exit`. Backgrounds without dedicated art render nothing instead of an empty placeholder box.
- 1.1.1 "Tap to land" is not a separate step: the app shell already unlocks audio on the first pointer down (and every Continue tap does it too).
- The privacy sentence of 1.2 is a Tuántuan say step before calibration; `CalibrateStep` also keeps its own muted line.
- Block recaps are `recap` steps at the end of scenes 1.2, 1.5, 1.8, 1.11 and 1.14. Because scene 1.2 is skipped once calibration is resolved, the block 1 recap is only shown on first start.

### Audio: approved source only, missing clip skipped
- `ma1`–`ma5` were added to `content/chapter-01/audio-manifest.json` from the approved source (`carr-engineering/shenzhen-mandarin-audio`, folder `mandarin_syllables_voice1_aac_48k/`, source data.gov.tw 5961) and downloaded with `node scripts/fetch-audio.mjs`.
- `ni3_hao3` (你好) is still `to_record` and no clip exists in the approved sources. Nothing was faked. Steps that need the clip are skipped or lose their Play button, and the learner is never blocked:
  - 1.1.2 (greeting "你好! Nǐ hǎo! That means hello.") and 1.13.1 ("This is 你好: nǐ hǎo, hello.") stay as text without a Play button.
  - Skipped: 1.1.6 (say 你好), 1.13.2 ("You hear ní hǎo…"), 1.13.5 ("Who is calling?"), the 你好 speak step of 1.13.6.
  - The passport omits 你好; the review word exercise offers the two available choices 妈妈 and 爸爸.
  - The script text of the 1.14 recap and passport still names 你好, ready for when the clip is recorded.

### Assessed and unassessed tones
- Only tone 1 is assessed (`speak` mode `tone` on `ma1`, `a1`, `e1`). Tones 2, 3, 4 and the neutral tone use mode `any`: the feedback is "Heard you. The story goes on." and never says the tone or word was correct. The tip stays on screen through `hint`/`instruction`.
- The review's speaking exercise is `ma1`, mode `tone`, two tries, with "No mic" available.

### Calibration gate
- Scene 1.2 stays in the content. On first start the lesson now opens on scene 1.1 and reaches calibration naturally; a cursor on the calibration scene stays, and an old cursor past calibration is pulled back to 1.2. Once calibration is completed or skipped, scene 1.2 is skipped as before.

### Review and passport
- The review step lists its 6 exercises in the lesson JSON (by ear, with marks, trace, say, word, vowel). They run in a shuffled order, one after the other, with the normal step components. The SRS missed-item queue does not exist on `main` yet, so the queue-first ordering is not implemented; a queue can later be passed as preferred indices without changing the component.
- The passport records one review event per item (`skill: listen`, `rating: good`, first exposure) and remembers the stamp per step key so a reload or a replay after "Restart lesson" never records the same items twice. No score.

### Validation
- `scripts/content-checks.ts` now collects audio ids inside review exercises, checks nested `speak` items, and checks that every `listen_choose` with feedback explains every answer: a right message per prompt and a wrong message for every (heard, chose) pair. With `colours: after_answer` or `never`, every choice must carry a mark-free label.

## Lesson 1 playable (2026-12-30, PR: lesson content)

### Lesson 1 JSON built from the rewritten script
- `content/chapter-01/lesson-01.json` now follows `docs/script/chapter-01.md` (Lesson 1, script v2): 14 scenes (1.1–1.14), 70 steps, 10 items (`a1`, `o1`, `e1`, `ma1`–`ma5`, `ma1_ma5`, `ba4_ba5`). Version bumped to 2.
- Scene backgrounds follow the script settings: `arrivals_hall`, `security_gate` (1.4, gate opens on the assessed tone-1 pass), `passport_queue`, `low_barrier`, `passport_control`, `baggage_hall`, `baggage_carousel`, `phone_by_exit`, `exit`. Backgrounds without dedicated art render nothing instead of an empty placeholder box.
- 1.1.1 "Tap to land" is not a separate step: the app shell already unlocks audio on the first pointer down (and every Continue tap does it too).
- The privacy sentence of 1.2 is a Tuántuan say step before calibration; `CalibrateStep` also keeps its own muted line.
- Block recaps are `recap` steps at the end of scenes 1.2, 1.5, 1.8, 1.11 and 1.14. Because scene 1.2 is skipped once calibration is resolved, the block 1 recap is only shown on first start.

### Audio: approved source only, missing clip skipped
- `ma1`–`ma5` were added to `content/chapter-01/audio-manifest.json` from the approved source (`carr-engineering/shenzhen-mandarin-audio`, folder `mandarin_syllables_voice1_aac_48k/`, source data.gov.tw 5961) and downloaded with `node scripts/fetch-audio.mjs`.
- `ni3_hao3` (你好) is still `to_record` and no clip exists in the approved sources. Nothing was faked. Steps that need the clip are skipped or lose their Play button, and the learner is never blocked:
  - 1.1.2 (greeting "你好! Nǐ hǎo! That means hello.") and 1.13.1 ("This is 你好: nǐ hǎo, hello.") stay as text without a Play button.
  - Skipped: 1.1.6 (say 你好), 1.13.2 ("You hear ní hǎo…"), 1.13.5 ("Who is calling?"), the 你好 speak step of 1.13.6.
  - The passport omits 你好; the review word exercise offers the two available choices 妈妈 and 爸爸.
  - The script text of the 1.14 recap and passport still names 你好, ready for when the clip is recorded.

### Assessed and unassessed tones
- Only tone 1 is assessed (`speak` mode `tone` on `ma1`, `a1`, `e1`). Tones 2, 3, 4 and the neutral tone use mode `any`: the feedback is "Heard you. The story goes on." and never says the tone or word was correct. The tip stays on screen through `hint`/`instruction`.
- The review's speaking exercise is `ma1`, mode `tone`, two tries, with "No mic" available.

### Calibration gate
- Scene 1.2 stays in the content. On first start the lesson now opens on scene 1.1 and reaches calibration naturally; a cursor on the calibration scene stays, and an old cursor past calibration is pulled back to 1.2. Once calibration is completed or skipped, scene 1.2 is skipped as before.

### Review and passport
- The review step lists its 6 exercises in the lesson JSON (by ear, with marks, trace, say, word, vowel). They run in a shuffled order, one after the other, with the normal step components. The SRS missed-item queue does not exist on `main` yet, so the queue-first ordering is not implemented; a queue can later be passed as preferred indices without changing the component.
- The passport records one review event per item (`skill: listen`, `rating: good`, first exposure) and remembers the stamp per step key so a reload or a replay after "Restart lesson" never records the same items twice. No score.

### Validation
- `scripts/content-checks.ts` now collects audio ids inside review exercises, checks nested `speak` items, and checks that every `listen_choose` with feedback explains every answer: a right message per prompt and a wrong message for every (heard, chose) pair. With `colours: after_answer` or `never`, every choice must carry a mark-free label.

## Tuántuan the panda in the app (2026-12-30, early polish exception)

### Scope and approval
- Tuántuan, the panda guide, now appears next to his speech in every `say` step (`speaker: "tuantuan"`). This is an approved exception to "no UI polish before milestone M8", for the panda only. No other screen or component is restyled.

### Design and implementation
- The drawing is reused exactly from the official signature design (`Signature.dc.html`): same 400×500 viewBox, shapes, scarf, sprout and 团 medallion. The caption under the panda ("Tuántuan 团团") is not shown: the name already appears as the speaker next to the speech. `support.js`, the `vendor/` folder and the design README were not copied; no dependency was added.
- One reusable component: `apps/web/src/components/Tuantuan.tsx`. Its SVG gradient id is generated per instance with React `useId()` (sanitised) so several pandas cannot clash.
- Every colour is a `--tuantuan-*` token in `apps/web/src/styles/tokens.css` holding the exact design values (body `#ffffff` → `#d5e6e3`, dark `#23343a`, ear and scarf `#ff6b4a`, sprout `#1f8a63` / `#8be06a` / `#4fc47a`, eye `#10191d`, mouth `#7a2436`, tongue `#ff8a8f`, scarf tail `#e44d35`, stripe `#ffa68f`, medallion `#ffd15c` and ink `#7a2a12`, shadow `#06382f`, backdrop `#bfeedb`). They are fixed illustration values and are not overridden in dark mode.
- Layout: at 375 px the panda is 5.5rem wide on the left of the speech; the text column takes the remaining width (`min-width: 0`) and the buttons wrap under the text, so nothing is pushed off screen. From 30rem the panda is 7.5rem wide.
- Animation is CSS only: gentle breathing on the body, a blink on the eyes and a small wave of the right arm. All three are disabled under `prefers-reduced-motion: reduce`.
- Accessibility: the SVG is `role="img"` with `aria-label="Tuántuan, your panda guide"`.
- Tests: `apps/web/src/components/Tuantuan.test.tsx` (label, medallion, no caption, tokens only, unique gradient ids) and two `SayStep` render tests (panda shown for Tuántuan, not for another speaker).

## Tuántuan the panda in the app (2026-12-30, early polish exception)

### Scope and approval
- Tuántuan, the panda guide, now appears next to his speech in every `say` step (`speaker: "tuantuan"`). This is an approved exception to "no UI polish before milestone M8", for the panda only. No other screen or component is restyled.

### Design and implementation
- The drawing is reused exactly from the official signature design (`Signature.dc.html`): same 400×500 viewBox, shapes, scarf, sprout and 团 medallion. The caption under the panda ("Tuántuan 团团") is not shown: the name already appears as the speaker next to the speech. `support.js`, the `vendor/` folder and the design README were not copied; no dependency was added.
- One reusable component: `apps/web/src/components/Tuantuan.tsx`. Its SVG gradient id is generated per instance with React `useId()` (sanitised) so several pandas cannot clash.
- Every colour is a `--tuantuan-*` token in `apps/web/src/styles/tokens.css` holding the exact design values (body `#ffffff` → `#d5e6e3`, dark `#23343a`, ear and scarf `#ff6b4a`, sprout `#1f8a63` / `#8be06a` / `#4fc47a`, eye `#10191d`, mouth `#7a2436`, tongue `#ff8a8f`, scarf tail `#e44d35`, stripe `#ffa68f`, medallion `#ffd15c` and ink `#7a2a12`, shadow `#06382f`, backdrop `#bfeedb`). They are fixed illustration values and are not overridden in dark mode.
- Layout: at 375 px the panda is 5.5rem wide on the left of the speech; the text column takes the remaining width (`min-width: 0`) and the buttons wrap under the text, so nothing is pushed off screen. From 30rem the panda is 7.5rem wide.
- Animation is CSS only: gentle breathing on the body, a blink on the eyes and a small wave of the right arm. All three are disabled under `prefers-reduced-motion: reduce`.
- Accessibility: the SVG is `role="img"` with `aria-label="Tuántuan, your panda guide"`.
- Tests: `apps/web/src/components/Tuantuan.test.tsx` (label, medallion, no caption, tokens only, unique gradient ids) and two `SayStep` render tests (panda shown for Tuántuan, not for another speaker).
