# Roadmap

The task list. Live progress is in the GitHub issues, milestones and project board (see [CONTRIBUTING](../CONTRIBUTING.md)). No fixed owners: take any free task of the current milestone. A milestone ends when its "Done when" is true on staging.

## M0: Foundations
- **M0.1** Repository, pnpm workspaces, lint, format, CI
- **M0.2** Buy the domain on Cloudflare; Worker, D1 staging and production, deploy pipeline
- **M0.3** React + Vite shell, theme tokens, tone colours
- **M0.4** Zod schemas for lessons, items, events
- **M0.5** Content validator and audio check in CI

**Done when:** A placeholder page deploys automatically to the domain and an invalid lesson file fails CI.

## M1: One scene, end to end
- **M1.1** Scene engine: load JSON, run steps, resume
- **M1.2** `say`, `trace` and `speak` steps with No mic
- **M1.3** Audio player and fetch script integration; check `a3` and `o4`
- **M1.4** Pitch capture, calibration, tone 1 classifier
- **M1.5** IndexedDB progress and event log
- **M1.6** `packages/srs`: events to FSRS cards, with tests

**Done when:** On an iPhone and an Android phone, scene 1.3 (security gate) plays, the gate opens on a flat tone, and it works without a mic.

## M2: Accounts and sync
- **M2.1** Clerk application, sign-up, sign-in and sign-out screens, guest mode
- **M2.2** Clerk token verification in the Worker, D1 migrations
- **M2.3** Sync API and guest merge; measure CPU time on staging
- **M2.4** Account deletion and data export
- **M2.5** Clerk production instance and DNS records
- **M2.6** Privacy page

**Done when:** A guest plays, signs up, and finds the same progress on a second device.

## M3: Lesson 1 complete
- **M3.1** `listen_choose`, `input` and `tap` steps
- **M3.2** Content for scenes 1.1 to 1.10
- **M3.3** Tone 2, 3, 4 and neutral analysis
- **M3.4** Review generator and passport
- **M3.5** Practice hub

**Done when:** Lesson 1 is playable start to finish and its items appear in practice.

## M4: Chapter 1 complete
- **M4.1** `build`, `sort` and `drag` steps, puff effect
- **M4.2** Lesson 2 content and audio
- **M4.3** Lesson 3 content and audio
- **M4.4** Lesson 4 content and audio
- **M4.5** Lesson 5 content and audio
- **M4.6** Lesson 6 content and audio
- **M4.7** Offline support (Service Worker)
- **M4.8** End-to-end tests of each lesson, with and without mic

**Done when:** All 36 scenes pass on desktop, iOS and Android.

## M5: Beta
- **M5.1** Test with 5 to 10 real beginners and tune tone thresholds
- **M5.2** Replace weak audio with native recordings
- **M5.3** Accessibility pass
- **M5.4** Monitoring and backups

**Done when:** The voice target in section 8 of the spec is met and blocking bugs are closed.

## M6: Chapter 2
- **M6.1** Write the Chapter 2 script
- **M6.2** Tone-change rules and tone-pair analysis
- **M6.3** Lessons 7 to 9 content and audio
- **M6.4** Lessons 10 to 12 content and audio

**Done when:** Lessons 7 to 12 are playable.

## M7: Chapters 3 to 8
- **M7.1** Character cards, sentences, grammar, branching dialogues
- **M7.2** Offline TTS pipeline with native review
- **M7.3** Chapter 3: script, content, audio
- **M7.4** Chapter 4: script, content, audio
- **M7.5** Chapter 5: script, content, audio
- **M7.6** Chapter 6: script, content, audio
- **M7.7** Chapter 7: script, content, audio
- **M7.8** Chapter 8: script, content, audio

**Done when:** Lessons 13 to 36 are playable and the word list matches the official HSK 1 syllabus.

## M8: Polish and growth
- **M8.1** UI overhaul with Astra
- **M8.2** City map and train transitions
- **M8.3** Google and GitHub login

**Done when:** The redesigned app is live.
