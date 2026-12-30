# Technical Specification

Version 0.2, 30 December 2026. Platform limits were checked on this date; check them again before launch.

## 1. Goal and scope
A web app (desktop and mobile browsers) that can run all of HSK 1: 8 chapters, 36 lessons, 300 words. Delivery starts with Chapter 1. The engine is data-driven: adding a lesson means adding content files, not code, except when a new interaction type is needed.

UI stays minimal until the content is complete. Visual polish (with Astra) is a late milestone, so components must take all colours, spacing and artwork from theme tokens and content files.

Out of scope for now: native mobile apps, OAuth (Google, GitHub), payments, HSK 2 to 9.

## 2. Requirements

### 2.1 Functional
| ID | Requirement |
| --- | --- |
| F1 | Play a lesson as a sequence of first-person scenes; resume at the last scene. |
| F2 | Play audio at normal and slow speed, after a user tap. |
| F3 | Listening, pinyin typing, syllable building, tapping, sorting and tracing exercises. |
| F4 | Speaking with tone feedback: two tries, then continue. "Not heard" is never a mistake. |
| F5 | "No mic" button on every speaking step. |
| F6 | No score and no blocking. A mistake adds the item to the review queue. |
| F7 | Listening mistake: play the correct sound, then the chosen one. |
| F8 | Writing: on the second miss, show the answer and let the player copy it. |
| F9 | End of lesson: Review (4 to 8 exercises, different format, topped up at random), then Passport. |
| F10 | Practice hub: spaced repetition over everything learned, without replaying lessons. |
| F11 | Register and log in with email and password (Clerk), recover a password, log out, delete account. |
| F12 | Guest mode: play without an account; progress merges into the account on sign-up. |
| F13 | Chapter map (cities and places) and a train transition between cities (late milestone). |

### 2.2 Non-functional
| ID | Requirement |
| --- | --- |
| N1 | Runs on Cloudflare only. |
| N2 | No server-side speech processing. |
| N3 | Works on current Chrome, Safari (iOS included), Firefox and Edge. |
| N4 | A lesson already opened keeps working offline. |
| N5 | Initial JavaScript under 250 KB gzipped; lesson audio preloaded per lesson. |
| N6 | Tone information is never colour only: tone marks stay visible. Keyboard, touch and mouse work. |
| N7 | The whole repository is in English. |
| N8 | Content is validated in CI: an invalid lesson or missing audio file fails the build. |

### 2.3 Developer requirements
- Node.js 24 LTS, pnpm, Git, a GitHub account each.
- One shared Cloudflare account (each developer invited as a member), one domain bought on Cloudflare.
- One shared Clerk application (both developers invited). Outside contributors use their own Clerk development keys.
- Wrangler (installed by the project), a phone for real microphone tests.

## 3. Stack
| Need | Choice |
| --- | --- |
| Language | TypeScript, strict |
| Repository | pnpm workspaces |
| Web client | React + Vite, plain CSS with tokens |
| API | Hono on one Cloudflare Worker |
| Web hosting | Workers static assets (same Worker) |
| Database | D1 with Drizzle ORM and SQL migrations |
| Auth | Clerk, free Hobby plan: `@clerk/react` in the client, `@clerk/hono` / `@clerk/backend` in the Worker |
| Validation | Zod schemas shared by client, API and content checks |
| Spaced repetition | ts-fsrs (FSRS, the scheduler family Anki also offers) |
| Pitch detection | pitchy |
| Offline | Service Worker + IndexedDB |
| Tests | Vitest, Playwright |
| CI/CD | GitHub Actions + Wrangler |

We use the FSRS library rather than copying Anki's code (Anki is AGPL).

**Change from the script's technical sheet:** audio ships as Workers static assets, not R2. Chapter 1 is only a few megabytes, deploys stay atomic and there is one service fewer. Move to R2 when total audio makes deploys slow.

## 4. Architecture
```
Browser (PWA)
  scene engine -> step components -> audio player, voice analyser (local only)
  IndexedDB: progress, cards, unsent events
        |  HTTPS /api/*
Cloudflare Worker: static assets + Hono API (verifies Clerk tokens)
        |
       D1: settings, progress, review events, cards

Browser <-> Clerk: sign-up, sign-in, sessions
```

```
apps/web/          React client
apps/api/          Worker, auth, D1, migrations
packages/shared/   Zod schemas and types
packages/srs/      Queue and FSRS logic, pure code
packages/voice/    Pitch and tone analysis
content/           Lessons as JSON, audio manifests
scripts/           Content validation, audio tools
docs/
```

## 5. Content model
A **lesson** holds **items** and **scenes**. A **scene** is a background plus ordered **steps**. A step is one of a small set of types, so new lessons reuse components.

| Step type | Purpose | Main parameters |
| --- | --- | --- |
| `say` | Companion or character line | speaker, text, audio, continue label |
| `calibrate` | Record the comfortable pitch range | prompts |
| `listen_choose` | Hear, then pick (one answer or an ordered list) | prompt audio, choices, rounds, colours mode, order |
| `trace` | Draw the tone shape | shape, audio |
| `speak` | Record and get feedback | target item, max tries, mode (`tone`, `burst`, `any`) |
| `input` | Type pinyin | targets, keys |
| `build` | Initial + final + tone wheels | initials, finals, targets |
| `sort` | Put cards in bins | cards, bins |
| `tap` | Tap hotspots in the scene | hotspots, target, count |
| `drag` | Drag an element (the ü dots) | element, goal |
| `review` | End-of-lesson exercises | min 4, max 8 |
| `passport` | Stamp new items, send to repetition | items |

A full example is in `content/chapter-01/lesson-01.json` (scene 1.3).

Rules:
- Each item stores **written** pinyin and **spoken** pinyin, because tone changes differ (`nǐ hǎo` is heard `ní hǎo`; `bù qù` is heard `bú qù`). Tone colours on screen follow the written form unless a scene says otherwise.
- Item and audio ids use tone numbers: `ba1`, `lv4` (`v` = ü), neutral = `5`.
- Every answer must have an audio file. The syllable builder only offers combinations that have one.
- Unknown step types fail validation. Backgrounds marked "free choice" are decoration.

## 6. Review and spaced repetition
- One card per item and skill: `listen`, `speak`, `write`. Add `read` (characters) from Chapter 3.
- Rating is silent: missed = Again, second try = Hard, first try = Good.
- `speak` results of "not heard" or "No mic" create no review event.
- The end-of-lesson Review takes the queue first and changes the exercise format; it fills up to 4 at random.
- The 6.5 chapter review takes 10 items, weakest first, with at least 3 listening, 3 speaking and 2 typing. Without a mic, speaking slots become listening.
- The client appends review events (UUID, item, skill, rating, time). The server ignores duplicates and computes card state from events in time order. This makes offline sync safe and lets us retune FSRS later.

## 7. Audio
- Prerecorded files only for Chapter 1. Synthesised speech is unreliable for isolated syllables and tones, and a browser model is very large (one Chinese Kokoro bundle is about 388 MB).
- Sources: open datasets (see `NOTICE.md`), and a native speaker for gaps and, ideally, for everything before public release.
- `content/chapter-01/audio-manifest.json` lists each file, its source and what is missing.
- Paths: `audio/zh/<id>.<ext>`. Slow playback uses `playbackRate = 0.7` with pitch preserved; record `_slow` versions only if that sounds bad.
- Unlock audio on the first tap (1.1). iOS requires it.
- Sentences (Chapter 3 on): generate offline on a developer machine with an open TTS model (candidate: Kokoro v1.1-zh, Apache-2.0), commit the files, and have a native speaker review them. Users never run the model.

## 8. Voice analysis (on device)
1. `getUserMedia` after a tap, with `echoCancellation`, `noiseSuppression` and `autoGainControl` off.
2. AudioWorklet frames, pitch with pitchy; drop silence and low-clarity frames.
3. Convert to semitones; normalise with the calibrated range.
4. Classify the contour. Starting rules, to tune with real beginners:
   - Tone 1: little change, upper part of range.
   - Tone 2: clear rise.
   - Tone 3: stays low, optionally dips or rises at the end. Creaky frames with no pitch count as low.
   - Tone 4: clear fall.
   - Neutral: judged mainly by duration relative to the first syllable.
5. Result: `pass`, `adjust` (with the hint from the script) or `not_heard`.

Limits to state in the UI and docs:
- This judges **tones only**, not consonants or vowels. It cannot tell which word was said. In scenes such as 2.5 the player taps the answer first, then says it.
- Splitting two syllables (`nǐ hǎo`) by pitch alone is fragile. In Chapter 1, assess only single syllables and the neutral-tone duration; other phrases use mode `any`.
- The puff test (2.3, 3.2) is a loudness-burst effect and is never assessed.

Speech recognition models (Whisper, sherpa-onnx) are not used in Chapter 1: heavy to download and weak on single syllables. Revisit for sentences.

Acceptance target before beta: on a labelled set recorded by at least 5 people on at least 3 phones, fewer than 10% of correct tones are rejected. Rejecting a correct answer is worse than accepting a weak one.

## 9. Accounts and security
- Clerk handles email and password sign-up, sign-in, email verification, password reset, sessions and bot protection. We never store passwords.
- Keep email verification on: it is included and makes password recovery safe.
- Use Clerk's prebuilt components with minimal theming. The free plan shows Clerk branding, has no MFA and fixes sessions at 7 days.
- The Worker verifies the session token on every `/api` request (with `authorizedParties` set to our domains) and takes the user id from it. The client never sends a user id.
- Guest mode needs no account. On first sign-in, local events are uploaded to that account.
- Account deletion: the Worker deletes the user's D1 rows, then deletes the Clerk user through the backend API.
- Keys: the publishable key is public; `CLERK_SECRET_KEY` lives in Wrangler secrets and `.dev.vars` only.
- Production Clerk needs our own domain. Add its DNS records in Cloudflare as **DNS only** (not proxied).
- The project does not depend on student offers.

## 10. API
| Method and path | Use |
| --- | --- |
| `GET /api/me` | Current user and settings |
| `GET /api/sync?since=` | Progress and cards |
| `POST /api/events` | Batch of review and progress events (idempotent) |
| `GET /api/export` | Export my data |
| `DELETE /api/me` | Delete D1 data and the Clerk user |

Lessons are static JSON, not API calls.

## 11. Database (D1)
| Table | Main fields |
| --- | --- |
| `user_settings` | user_id (Clerk id), pitch_low, pitch_high, no_mic |
| `progress` | user_id, lesson_id, scene_id, done_at |
| `review_event` | id (UUID), user_id, item_id, skill, rating, occurred_at |
| `card` | user_id, item_id, skill, FSRS state, due |

The script's `lessons` and `items` tables are replaced by versioned JSON in Git, so content is reviewed in pull requests.

## 12. Privacy
- Audio never leaves the device. Only results (pass, adjust) become events.
- Publish a privacy page before opening registration (GDPR): data stored, purpose, contact, export, deletion. Name Clerk (accounts) and Cloudflare (hosting) as processors. Belgium sets the age of digital consent at 13; confirm the rule for your audience.
- No third-party trackers.

## 13. Deployment and cost
- Environments: local (`wrangler dev`), `staging`, `production`, each with its own D1.
- Pull request: lint, types, tests, content validation. Merge to `main`: migrate and deploy staging. Git tag: production.
- Buy the domain on Cloudflare Registrar and attach it to the Worker as a custom domain.

| Item | Cost |
| --- | --- |
| Domain | Yearly, price depends on the extension |
| Workers Free | 0 USD (100,000 requests a day, 10 ms CPU per request) |
| Clerk Hobby | 0 USD up to 50,000 monthly retained users |
| D1, static assets | Within free quotas at this scale |

Password hashing happens at Clerk, so the Free plan should be enough. Measure CPU time of token verification and event sync on staging; limit sync batch size. If requests exceed 10 ms, Workers Paid costs 5 USD a month minimum.

## 14. Definition of "can run HSK 1"
All 36 lessons load from content files; every exercise works with and without a microphone; progress and repetition sync across devices; CI validates all content and audio.
