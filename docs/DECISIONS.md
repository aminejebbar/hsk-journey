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
- Block recaps are `recap` steps: the block 1 recap opens scene 1.3 (at the end of 1.2 it would never be shown, because resolving calibration inside 1.2 makes the gate skip the rest of that scene), and blocks 2 to 5 recap at the end of scenes 1.5, 1.8, 1.11 and 1.14.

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
- Unassessed speaking steps (mode `any`) still record a silent speak review event `good` when a voice is heard, as `SpeakStep` already did on `main`. That event only says the learner spoke; it is not a tone verdict. Revisit when tone 2–4 analysis lands (M3.3).
- `listen_choose` records one silent listen review event per answer: first-try right = `good`, right after a miss in the same exercise = `hard`, wrong = `again` (F6: a mistake enters the review queue). Only when the prompt audio belongs to a lesson item.

### Calibration gate
- Scene 1.2 stays in the content. On first start the lesson now opens on scene 1.1 and reaches calibration naturally; a cursor on the calibration scene stays, and an old cursor past calibration is pulled back to 1.2. Once calibration is completed or skipped, scene 1.2 is skipped as before.
- `playAudio` ignores an `AbortError` raised when a sound is interrupted before it started (for example Play then a quick answer), so an interruption no longer shows "Audio could not be played".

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

## Lesson 1 script decisions (2026-12-30, PR #60)

### Tone marks hidden until the answer in the ear-only exercise 1.11.2 (approved exception)
- The shared rules say tone marks stay visible on all pinyin. Dev A approved one exception: in exercise 1.11.2 ("By ear only", choose the tone of `ma` without marks), the tone marks and tone colours are hidden until the learner answers. After the answer, the correct choice is revealed with its mark and colour (`má` for `ma2`), and the wrong-answer feedback names the chosen tone with its mark.
- Reason: with the marks on screen, the learner can read the tone instead of hearing it. The exercise tests listening only, so the marks would give the answer away.
- This applies to 1.11.2 only. Exercise 1.10.2 ("With marks") keeps the marks and colours visible, as do all other steps of the lesson. The step schema carries this as `colours: "after_answer"` on the `listen_choose` step (and `"never"` for a fully hidden variant); the other listening steps use `"always"`.
- The meanings of 麻 and 骂 given in the script stay marked `TODO(native-review)` until a native speaker confirms them.

### Recognition exercises: 6 to 10 rounds, balanced, every wrong choice explained
- Every `listen_choose` exercise of Lesson 1 now has 6 to 10 rounds (8 rounds for the two four-tone exercises 1.10.2 and 1.11.2). The prompt pool is balanced (each prompt appears the same number of times) and shuffled on every play, so the lesson lasts about 30 minutes as announced.
- Every possible wrong choice has its own written feedback, explaining the difference (tone shape, vowel mouth shape, or word) and then playing the correct sound and the chosen one. No score is shown and nothing blocks.
- Tones 2, 3, 4 and the neutral tone are not assessed by the app yet. Their speaking steps say only "Heard you. The story goes on." and never that the tone was correct.
- No dictation exercise is included in Lesson 1.
## Decisions (2026-12-30, Dev A) — proposed by Dev A, to confirm with Dev B

### Local development only: no domain, no deployment for now
- Proposed by Dev A, to confirm with Dev B.
- We stay local. No domain purchase, no staging or production deployment (Workers, D1, custom domain) until a later decision.
- M0.2 (domain, Worker, D1, deploy pipeline) is deferred, not cancelled: issue #2 stays open and out of the current milestone scope.
- **Effect on the M0 "Done when"**: the deployment clause is dropped for now. M0 is done when an invalid lesson file fails CI; the placeholder page runs locally with `pnpm dev`. The original wording ("A placeholder page deploys automatically to the domain and an invalid lesson file fails CI") applies again once deployment is unblocked.
- Consequences: no Wrangler deploy workflow and no Cloudflare secrets in CI for now; the CI check remains lint, format, typecheck, tests and content validation.

### Accounts will use a Clerk development instance, locally
- Proposed by Dev A, to confirm with Dev B.
- When accounts arrive (M2), we use a Clerk development instance, local development only. No Clerk application is created now.
- Development keys stay in `apps/api/.dev.vars` locally (gitignored); no Wrangler secrets are set up.
- M2.5 (Clerk production instance and DNS records) is deferred until deployment is decided.
- **Effect on the M2 "Done when"**: "A guest plays, signs up, and finds the same progress on a second device" is simulated with a second browser profile against the local app; no hosted environment or production instance is involved for now.

### Real-phone testing postponed
- Proposed by Dev A, to confirm with Dev B.
- Real-phone testing (iPhone and Android) is postponed by Dev A for now. Tests run in desktop browsers, including headless Chromium at phone width with a synthetic microphone; no real voice and no real device is exercised.
- **Effect on the M1 "Done when"**: M1 must not be marked as done until real-phone testing happens. The M1 "Done when" ("On an iPhone and an Android phone, scene 1.3 (security gate) plays, the gate opens on a flat tone, and it works without a mic") stays unchanged and open.
- Issues whose acceptance depends on real-phone testing stay open until then: #7 (M1.2) and #10 (M1.5) are not closed by their implementation PRs. M5.1 (#31, test with 5 to 10 real beginners and tune tone thresholds) is where real voices and real phones are exercised. Issues that do not depend on a phone, such as #11 (M1.6), can close on their own.

## Real-phone testing moves from M1 to M5 (2026-12-31, Dev A) — proposed by Dev A, to confirm with Dev B

- Real-phone testing (iPhone and Android) moves from M1 to M5. It is **not done**; this entry records the move and supersedes the "Real-phone testing postponed" paragraph above, which kept M1 open until a phone test happened.
- M1 is now about the desktop browser slice (including headless Chromium at phone width with a synthetic microphone). M1 issues can close without a real-phone test: #7 (M1.2), #10 (M1.5) and #11 (M1.6). The M1 milestone can be closed once those issues are closed.
- The real-phone test is tracked as its own M5 issue: iPhone and Android run of Lesson 1 (calibration, live pitch curve, tone-1 gate opening on a flat tone, No mic path, resume after reload) with a real microphone and a real voice. It is not a condition for closing M1 anymore.
- M5.1 (#31, test with 5 to 10 real beginners and tune tone thresholds) still covers real voices and real phones with beginners; the new M5 issue covers the device/microphone smoke test before that.
- The M1 "Done when" line in `docs/ROADMAP.md` is not edited in this pass; when Dev B confirms, update the roadmap wording to drop the phone clause from M1 and add it to M5.

## Player feedback quick fixes (2026-12-31, Dev A and Dev B feedback)

The feedback itself is recorded in `docs/FEEDBACK.md`; it overrides older text in `docs/script/` and `docs/ROADMAP.md` where they conflict.

### Characters first, tap to reveal (changes "tone marks always visible" for characters only)
- Items that have Chinese characters now show the characters first, without pinyin or tone marks. Tapping, clicking or pressing Enter/Space on the characters reveals the pinyin (with its tone mark and colour) and the translation, and plays the item's audio (`apps/web/src/components/HanziReveal.tsx`).
- This applies to the passport, the word speaking steps and any surface that shows an item with characters. Syllables without characters (`ā`, `ō`, `ē`, `mā`…) still show pinyin with tone marks as before: there are no characters to show first.
- `ItemSchema` gains an optional `meaning`. The two word items use translations already present in the lesson text: `妈妈` → `mum`, `爸爸` → `dad`. No translation was invented.
- The rule "tone marks always visible" in `AGENTS.md` is now: tone marks stay visible on pinyin, except that characters are shown first and their pinyin/tone mark is revealed on tap.
- The word speaking instructions in 1.13 were shortened to "Say mum." / "Say dad." so they do not print the pinyin before the characters.

### Softer, lower audio and beep
- Source clips were measured with `ffmpeg volumedetect`: peaks sit at about 0 to -2.5 dBFS (several at 0.0 dB), so they are near clipping and loud on a phone speaker. The downloaded files are not committed or re-encoded.
- `playAudio` now plays every clip at `PLAYBACK_VOLUME = 0.55` (about -5 dB), which gives headroom and lowers the level without changing the recordings.
- The security-gate beep is softer: 520 Hz instead of 880 Hz, 170 ms, volume 0.07 instead of 0.2, a 30 ms attack, and a 1800 Hz low-pass filter.
- No voice threshold, content audio or source URL changed.

### No replay after a correct answer
- A correct listening answer no longer plays the prompt again; the Play button is hidden once the answer is given. A wrong answer still plays the correct sound followed by the chosen one for comparison. `replayPlan` in `listenChooseLogic.ts` holds this rule.

### Progress bars
- A lesson progress bar (step X of Y) sits above the scene header; calibration scenes are left out once calibration is resolved. Each listening exercise shows its round progress bar, and the review shows its exercise progress bar. Bars are `role="progressbar"` with min/max/now and a label, and carry the position as text too.

### Trace removed, a/o discrimination removed
- All `trace` steps are removed from Lesson 1, the review no longer accepts a `trace` exercise, `TraceStep` and `traceMath` are deleted, and `trace` is removed from `IMPLEMENTED_STEP_TYPES` so the content validator rejects any trace step if it comes back. The `trace` schema stays parseable so the validator can give its explicit "not implemented" message.
- The a/o vowel discrimination exercise in 1.12 and the matching vowel exercise in the review are removed. Teaching steps for a, o and e stay. The 1.11 recap no longer mentions tracing.
- The review now has four exercises: tone, syllable, speak and word.

### Tone numbers and contour shapes
- Listening choices can carry `tone`; the tone-only buttons in 1.11.2 and the review show the tone number plus a simple SVG contour shape (flat, rising, low dip, falling), not the academic text "Tone 1 — high and flat". The accessible name stays "Tone 1" etc. After the answer in 1.11.2 the marked pinyin is revealed with its tone colour as before.

### Fixes for #67 and #68
- #67: choices stay disabled until Play has been pressed in the round, with the hint "Press Play first, then choose." Play still enables answering even if the audio fails, so nobody is blocked.
- #68: listening progress (shuffled rounds, round index, current answer, misses) is saved per step key in IndexedDB and restored on reload; the review saves its shuffled order and position. A reload resumes the same round or review exercise instead of restarting it, so review events are not recorded twice. Saved progress is cleared when the exercise or review finishes.

## Tone game prototype (2026-12-31, separate branch and PR)

### Scope
- A short game prototype built from the player feedback in `docs/FEEDBACK.md`: one mechanic, two tones (tone 1 high and flat, tone 2 rising), 12 sounds, about 5 minutes. It does not rewrite Lesson 1 and does not start M2.
- Entry: the `Tone game` link in the header (`#game`), next to the existing `Lesson` link. The lesson stays the default view.
- The research attachment mentioned in the request was not present in the workspace. The prototype follows the feedback principles (one fun loop, short explanations only when useful, gentle difficulty, visible progress, no score, no blocking) as design ideas, not as proven findings from research.

### Mechanic and difficulty
- One loop: hear `mā` or `má` (in one of two voices), tap the matching contour (tone number + shape). A right tap grows one bamboo segment and moves on; a wrong tap shows a one-line hint, replays the sound and lets the learner tap again. There is no score and no way to get stuck: the buttons stay available and the answer is never locked away.
- Gentle difficulty in three levels of four sounds: level 1 shows pinyin + number + shape in voice 1; level 2 hides the pinyin and brings in the second voice; level 3 keeps two voices and no pinyin. A tip appears only when entering a level, and a short message only after an answer.
- Visible progress: progress bar with `role="progressbar"` and text "Sound X of 12", plus 12 bamboo segments that change from dashed outline to solid filled (shape, not colour alone). Tuantuan is reused as the guide; the contours, bamboo and layout are original inline SVG/CSS using the theme tokens.

### Audio voices
- The approved source `carr-engineering/shenzhen-mandarin-audio` already contains a second Mandarin voice: `mandarin_syllables_voice2_aac_48k/`. No new source was added.
- `content/chapter-01/audio-manifest.json` gains `ma1_v2` and `ma2_v2` from that folder (same source data.gov.tw 5961, same URL pattern, files `ma1_v2.m4a` and `ma2_v2.m4a`, `reviewed: false`), downloaded with `node scripts/fetch-audio.mjs`. Voice 1 clips (`ma1`, `ma2`) are unchanged.
- The game calls the existing `playAudio`; when this branch is combined with the feedback fixes PR, the softer playback volume applies automatically.

### Tests and checks
- `apps/web/src/game/ToneGame.test.tsx`: rounds balanced 6/6 across three levels, second voice used, progress clamping, short messages, intro render with Tuantuan and progress bar, no score.
- Played in Chromium at 375 px: 12 rounds, one wrong answer followed by a retry, progress and bamboo advance to 12/12, second-voice clips requested, no horizontal overflow, no score shown, "Play again" available.
