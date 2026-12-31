# Player feedback on Lesson 1 (2026-12-31)

Dev A and Dev B played Lesson 1 and gave the feedback below. It comes from two real players, not from a controlled study.

**These points override older text in `docs/script/chapter-01.md` and `docs/ROADMAP.md` wherever they conflict.** When the script or roadmap describes a pattern that contradicts a point here (for example tracing tones, pinyin-first display, replay after a correct answer, or the long lesson structure), this file wins until the script and roadmap are updated.

## What players said

1. **Chinese characters come first.** Tapping the characters shows the pinyin and the translation, and plays the audio. Showing pinyin before characters in the passport and in the review looked very bad.
2. **Sounds hurt our ears and get annoying.** Make them softer, more pleasant, with more variety.
3. **Do not replay the sound after a correct answer.** A replay is useful only after a wrong answer, to compare the two sounds.
4. **We need a progress bar.** In scene 1.9 the players felt they were not progressing.
5. **Tracing tones is useless.** Remove it.
6. **We liked 1.10:** all four tones together, telling them apart, with the colours.
7. **The a/o exercise in 1.12 is childish.** Remove that kind of exercise.
8. **"Tone 1 – High and flat" answer buttons feel academic.** Prefer tone numbers and contour shapes.
9. **The lesson is far too long and boring.** The players skipped steps with the browser console. They want one fun game loop that teaches while playing, adds short explanations and raises the difficulty as the player improves.

## Decisions taken from this feedback

- Characters are shown first, with tap/click/keyboard reveal of pinyin, translation and audio. This changes the "tone marks always visible" rule **for characters only**; pinyin tone marks stay visible everywhere else (see `docs/DECISIONS.md`).
- Audio playback and the security-gate beep are lowered and softened; source clips are checked for clipping and harsh peaks.
- A correct answer never replays the sound; a wrong answer still plays the correct sound and the chosen one for comparison.
- Progress bars are shown for the whole lesson and for each exercise.
- Trace steps and the a/o vowel discrimination exercise are removed.
- Text tone buttons are replaced by a tone number plus a contour shape.
- The two bugs found while playing are fixed: answering a listening exercise before pressing Play (#67), and reloading mid-exercise restarting it and recording review events again (#68).
- The next step is a short game prototype (one mechanic, two tones, about five minutes) that applies these points; it does not rewrite the whole lesson.
