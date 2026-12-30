# HSK 1 · Chapter 1: Beijing, First Sounds

Interactive script for lessons 1 to 6, with one shared technical sheet at the end · 30 December 2026

## Chapter overview

The player lands in Beijing and crosses the city with 团团 Tuántuan, a panda companion. Everything is seen in first person. The chapter teaches 15 words and puts most of the effort into listening, tones and pinyin.

| Lesson | Place | Sounds | New words |
| --- | --- | --- | --- |
| 1 | Airport | 4 tones, neutral tone, a o e | 你好, 妈妈, 爸爸 |
| 2 | Subway | i u ü, b p m f | 不, 一, 五 |
| 3 | Hutong | d t n l, puff of air | 大, 他 |
| 4 | Jingshan Park | g k h, ai ei ao ou | 好, 狗 |
| 5 | Temple of Heaven | j q x, ü spelling | 七, 去 |
| 6 | Tian’anmen Square | Story review | 你, 谢谢, 再见 |

## Shared rules

- **No score, no blocking.** A mistake adds the item to the review queue.
- **Listening mistake:** play the correct sound, then the chosen one, so the player can compare.
- **Speaking:** two tries, then the story continues. “Not heard” is never a mistake. A “No mic” button is always available.
- **Writing:** on the second miss, show the answer and let the player copy it.
- **Tone colours:** 1 red #E53935 (high, flat) · 2 orange #FB8C00 (rising) · 3 green #43A047 (low) · 4 blue #1E88E5 (falling) · neutral grey #8E8E8E (short, light). Tone marks stay visible at all times.
- **End of each lesson:** a Review scene (4 to 8 exercises from the queue, in a different format, topped up at random), then a Passport scene that stamps new items and sends them to spaced repetition.
- **Free choice:** anything marked this way is decoration.

## Lesson 1: The Airport

**Goal for the learner:** hear and say the four tones of Mandarin, tell them apart by ear, and say hello, mum and dad.

**Can-do by the end of the lesson:**
- I can hear the difference between the four tones of ma, and between a full tone and the neutral tone.
- I can say mā, má, mǎ, mà, and I can say the vowels a, o, e.
- I can say 你好 (hello), 妈妈 (mum) and 爸爸 (dad).

**Length:** about 30 minutes, in 5 blocks of 5 to 7 minutes.
**New sounds:** the four tones of ma (mā, má, mǎ, mà), the neutral tone (ma), the vowels a, o, e.
**New words:** 你好 nǐ hǎo (hello), 妈妈 māma (mum), 爸爸 bàba (dad).
**No mic:** every speaking step has a “No mic” button. Nothing blocks, and no exercise shows a score.

**Lesson map**

| Block | Time | Goal | Scenes |
| --- | --- | --- | --- |
| 1. Landing and your voice | 5 min | Meet Tuántuan, say hello, calibrate your voice | 1.1–1.2 |
| 2. Pinyin and the first two tones | 7 min | Understand pinyin and tones; hear and say tone 1 and tone 2 | 1.3–1.5 |
| 3. Low, falling and light | 6 min | Hear and say tone 3, tone 4 and the neutral tone | 1.6–1.8 |
| 4. Telling tones apart | 6 min | Compare tones in pairs, trace tones 2 and 4, recognise all four with a hint and by ear only | 1.9–1.11 |
| 5. Vowels, words and goodbye | 6 min | Say a, o, e and the lesson words; recap, review and passport | 1.12–1.14 |

**Notes for reviewers and builders**
- Every speech bubble has at most three short sentences, and every screen teaches one new idea.
- Every exercise lists its instruction, items, correct answer, feedback for right and wrong answers, and the audio needed.
- Every listening exercise has 6 to 10 rounds. The prompt pool is balanced (each item appears the same number of times) and shuffled on every play. Wrong-answer feedback is written for every possible wrong choice.
- Audio ids marked **[missing]** are not in `content/chapter-01/audio-manifest.json` yet. `ni3_hao3` is listed there as `to_record`; `ma1`, `ma2`, `ma3`, `ma4` and `ma5` are not listed at all.
- Tone colours follow the shared rules at the top of this chapter. Tone marks stay visible on all pinyin, except in the ear-only exercise 1.11.2, where the mark and colour are revealed after the answer. This exception was approved by Dev A and is recorded in `docs/DECISIONS.md`.
- Tones 2, 3, 4 and the neutral tone are not assessed by the app yet (M3.3). Their speaking steps say only “Heard you. The story goes on.”; they never say the tone was correct.
- Glosses and English comparisons (mouth shapes, “Huh?”, “yes”) are `TODO(native-review)`. The meanings of 麻 and 骂 are kept with that tag.
- On the current app, `say`, `calibrate`, `trace` and `speak` have components, and only tone 1 is assessed. The other formats below are specified for content and wait for their step component (see the pull request).

### Block 1 — Landing and your voice (5 min)

**Goal:** meet Tuántuan, unlock the audio, say hello, and give the app your comfortable voice range (or skip).

#### 1.1 Arrival

**Setting:** arrivals hall. **Required:** Tuántuan, speech bubble, audio.

1. **Tap to land.** The first tap unlocks audio on the device.
2. **Tuántuan appears.** Speech bubble: “你好! Nǐ hǎo! That means hello.” Audio: `ni3_hao3` **[missing]**. Play repeats the audio.
3. **Tuántuan introduces himself.** “I’m Tuántuan, your panda guide.” (1 sentence)
4. **Tuántuan introduces the course.** “This is your Mandarin course: a story that starts here in Beijing.” (1 sentence)
5. **What you will be able to do.** “By the end of this lesson, you will hear the difference between the four tones and say them. You will also say hello, mum and dad in Chinese.” (2 sentences)
6. **Exercise 1.1.6 — Say hello (not assessed).**
   - **Format:** speak (`speak`, mode `any`), item 你好, 1 try.
   - **Instruction:** “Reply 你好. Listen and repeat.”
   - **Items:** 你好 nǐ hǎo.
   - **Correct answer:** 你好 (any voice attempt counts).
   - **If right:** “Heard you. The story goes on.”
   - **If wrong:** none (not assessed).
   - **Audio needed:** `ni3_hao3` **[missing]**.
   - **No mic:** always available; continues the same way.

#### 1.2 Your voice (calibration)

**Setting:** arrivals hall. **Required:** Tuántuan, microphone, Skip.

1. **Why calibration exists.** Tuántuan: “Every voice is different. Some voices sit higher, some lower. I need to know your comfortable range so I can compare your tones with your own voice, not with mine.” (3 sentences)
2. **Privacy sentence, shown before the permission prompt.** “Your voice is analysed on your device and never sent.” (1 sentence; unchanged from the app.)
3. **Calibration.** Tuántuan: “You will say ‘aaa’ three times: normally, then a little higher, then a little lower.” (1 sentence)
   - **Calibration step:** prompts “Say aaa normally”, “then a bit higher”, “then a bit lower”.
   - The app stores the comfortable range on the device.
   - **Skip** is always available. Skipping is remembered, and calibration is asked once (see `docs/DECISIONS.md`).
   - If a take is silent or too short: “I could not hear enough voice. Try again, or skip.”
   - **No mic path:** Skip. A skipped calibration leaves the contour-only tone check; the learner is never blocked.

**Block 1 recap (short card, 10 s).** “You met Tuántuan and unlocked the sound. You said 你好, and your voice is ready (or skipped).” (2 sentences)

### Block 2 — Pinyin and the first two tones (7 min)

**Goal:** understand what pinyin and a tone are, then hear and say tone 1 and tone 2 of ma.

#### 1.3 Pinyin and tones

**Setting:** arrivals hall. **Required:** audio buttons.

1. **What pinyin is.** Tuántuan: “Pinyin writes Mandarin sounds with Latin letters. Each syllable is one beat of sound, like mā. The little mark above a letter shows the tone.” (3 sentences)
2. **What a tone is.** Tuántuan: “A tone is the shape of your voice across a syllable. In Mandarin, a different tone makes a different word. Listen: mā means mum.” (3 sentences) Audio: `ma1` **[missing]**.
3. **Tone changes meaning.** Tuántuan: “Now listen: mǎ means horse. Same letters, different tone, different meaning.” (2 sentences) Audio: `ma3` **[missing]**.
   - Note: mǎ is introduced here as a word; its tone shape is taught in 1.6.
4. **Exercise 1.3.4 — Mum or horse?**
   - **Format:** listen and choose (`listen_choose`), 2 choices, 6 rounds, marks and colours visible. Prompt pool: 3 × `ma1`, 3 × `ma3`, shuffled.
   - **Instruction:** “Listen. Tap the meaning you hear.”
   - **Choices:** `mā` — mum (`ma1`), `mǎ` — horse (`ma3`).
   - **Correct answers:** every `ma1` → `mā`, mum; every `ma3` → `mǎ`, horse.
   - **If right:** “Yes — mā means mum.” / “Yes — mǎ means horse.”
   - **If wrong — every wrong choice:**
     | Heard | Chose | Feedback |
     | --- | --- | --- |
     | `mā` (mum) | `mǎ` (horse) | “You chose mǎ (tone 3, low): horse. This one is mā (tone 1, high and flat): mum. Listen: mā … mǎ.” |
     | `mǎ` (horse) | `mā` (mum) | “You chose mā (tone 1, high and flat): mum. This one is mǎ (tone 3, low): horse. Listen: mǎ … mā.” |
   - **Audio needed:** `ma1`, `ma3` **[both missing]**.

#### 1.4 Tone 1: high and flat

**Setting:** the security gate. **Required:** a gate that beeps on a flat note.

1. **Explanation.** Tuántuan: “Tone 1 is high and flat. Keep your voice high and steady, like a long beep. Tap Play to hear mā.” (3 sentences) Audio: `ma1` **[missing]**.
   - **Word example:** mā 妈 — mum (met in 1.3).
2. **Listen.** Tuántuan: “Listen again: mā. High and flat from start to finish.” (2 sentences) Audio: `ma1` **[missing]**.
3. **Exercise 1.4.3 — Say mā (imitate).**
   - **Format:** speak (`speak`, item mā `ma1`, mode `tone`, 2 tries). Tone 1 is assessed.
   - **Instruction:** “Say mā. Keep it high and flat.”
   - **Items:** mā `ma1` (tone 1).
   - **Correct answer:** a high, flat tone 1.
   - **If right:** “High and flat: that is tone 1.”
   - **If wrong / adjust:** “Hold the note. Don’t let it drop.” (same hint as today)
   - **If not heard:** “I did not hear you. That is not a mistake: try again, or use No mic.” No try is used.
   - **No mic:** always available; continues without a review event.
   - **Audio needed:** `ma1` **[missing]**. The model was played in steps 1 and 2; the speak step has no replay button yet.
4. **Common mistake.** Tuántuan: “A common mistake is starting high and then letting your voice fall, like in English ‘yes’. Keep the pitch level all the way to the end.” (2 sentences)
5. **Exercise 1.4.5 — Trace tone 1.**
   - **Format:** trace (`trace`, shape `flat`).
   - **Instruction:** “Trace the flat line. Tap mā to hear it while you draw.”
   - **Items:** audio `ma1`.
   - **Correct answer:** a level line (flat shape).
   - **If right:** “Nice and steady.”
   - **If wrong:** “Keep the line level, like the voice.” The guide is shown again; not counted as a mistake.
   - **Audio needed:** `ma1` **[missing]**.

#### 1.5 Tone 2: rising

**Setting:** passport queue. **Required:** audio.

1. **Explanation.** Tuántuan: “Tone 2 rises, like asking ‘Huh?’ in English. Start in the middle of your voice and climb up. Tap Play to hear má.” (3 sentences) Audio: `ma2` **[missing]**.
   - **Word example:** má 麻 — hemp. `TODO(native-review)`
2. **Listen.** Tuántuan: “Listen again: má. It starts in the middle and goes up.” (2 sentences) Audio: `ma2` **[missing]**.
3. **Exercise 1.5.3 — Say má (imitate, not assessed yet).**
   - **Format:** speak (`speak`, item má `ma2`, mode `any`, 2 tries). Tone 2 analysis does not exist yet (M3.3), so this step gives no tone verdict.
   - **Instruction:** “Say má. Start in the middle and climb.”
   - **Items:** má `ma2` (tone 2).
   - **Correct answer:** any voice attempt counts; the app only hears that the voice was there.
   - **If right:** “Heard you. The story goes on.” It never says the tone was correct.
   - **If wrong / adjust:** none yet (no tone verdict). The tip stays on screen: “Start in the middle and climb.”
   - **If not heard:** “I did not hear you. That is not a mistake: try again, or use No mic.” No try is used.
   - **No mic:** always available; continues without a review event.
   - **Audio needed:** `ma2` **[missing]**.
4. **Common mistake.** Tuántuan: “A common mistake is starting too high, so there is no room left to rise. Start lower and let your voice climb.” (2 sentences)
5. **Exercise 1.5.5 — Flat or rising?**
   - **Format:** listen and choose (`listen_choose`), 2 choices, 6 rounds, marks and colours visible. Prompt pool: 3 × `ma1`, 3 × `ma2`, shuffled.
   - **Instruction:** “Listen. Tap the syllable you hear.”
   - **Choices:** `mā` (`ma1`, tone 1, high and flat), `má` (`ma2`, tone 2, rising).
   - **Correct answers:** every `ma1` → `mā`; every `ma2` → `má`.
   - **If right:** “Yes — mā stays flat: tone 1.” / “Yes — má rises: tone 2.”
   - **If wrong — every wrong choice:**
     | Heard | Chose | Feedback |
     | --- | --- | --- |
     | `mā` | `má` | “You chose má (tone 2, rising). This one is mā (tone 1, high and flat). Listen: mā … má.” |
     | `má` | `mā` | “You chose mā (tone 1, high and flat). This one is má (tone 2, rising). Listen: má … mā.” |
   - **Audio needed:** `ma1`, `ma2` **[both missing]**.

**Block 2 recap (short card, 10 s).** “Pinyin writes the sounds; the mark shows the tone. You heard and said tone 1, high and flat, and tone 2, rising.” (2 sentences)

### Block 3 — Low, falling and light (6 min)

**Goal:** hear and say tone 3, tone 4 and the neutral tone.

#### 1.6 Tone 3: low

**Setting:** a low barrier. **Required:** a low barrier Tuántuan ducks under.

1. **Explanation.** Tuántuan: “Tone 3 is low, like ducking under a low barrier. Go down to the bottom of your voice and stay there, then lift a little at the end. Tap Play to hear mǎ.” (3 sentences) Audio: `ma3` **[missing]**.
   - **Word example:** mǎ 马 — horse (met in 1.3).
2. **Listen.** Tuántuan: “Listen again: mǎ. Low and steady, with a small lift at the end.” (2 sentences) Audio: `ma3` **[missing]**.
3. **Exercise 1.6.3 — Say mǎ (imitate, not assessed yet).**
   - **Format:** speak (`speak`, item mǎ `ma3`, mode `any`, 2 tries). Tone 3 analysis does not exist yet (M3.3), so this step gives no tone verdict.
   - **Instruction:** “Say mǎ. Go low and stay low.”
   - **Items:** mǎ `ma3` (tone 3); a creaky voice is accepted when tone 3 is analysed later.
   - **Correct answer:** any voice attempt counts; the app only hears that the voice was there.
   - **If right:** “Heard you. The story goes on.” It never says the tone was correct.
   - **If wrong / adjust:** none yet (no tone verdict). The tip stays on screen: “Go lower.”
   - **If not heard:** “I did not hear you. That is not a mistake: try again, or use No mic.” No try is used.
   - **No mic:** always available; continues without a review event.
   - **Audio needed:** `ma3` **[missing]**.
4. **Common mistake.** Tuántuan: “A common mistake is staying in the middle, so it sounds like a small dip. Go right down to the bottom of your voice.” (2 sentences)
5. **Exercise 1.6.5 — Trace tone 3.**
   - **Format:** trace (`trace`, shape `dip`).
   - **Instruction:** “Trace the low line. Tap mǎ to hear it while you draw.”
   - **Items:** audio `ma3`.
   - **Correct answer:** a dip that stays low (dip shape).
   - **If right:** “Low and steady.”
   - **If wrong:** “Go down, stay low, then lift a little at the end.” The guide is shown again; not counted as a mistake.
   - **Audio needed:** `ma3` **[missing]**.

#### 1.7 Tone 4: falling

**Setting:** passport control, an officer with a stamp. **Required:** officer, passport, stamp.

1. **Explanation.** Tuántuan: “Tone 4 falls sharply from high to low, like a stamp coming down. Start high and drop quickly. Tap Play to hear mà.” (3 sentences) Audio: `ma4` **[missing]**.
   - **Word example:** mà 骂 — to scold. `TODO(native-review)`
2. **Listen.** Tuántuan: “Listen again: mà. High to low, firm and quick.” (2 sentences) Audio: `ma4` **[missing]**.
3. **Exercise 1.7.3 — Say mà (imitate, not assessed yet).**
   - **Format:** speak (`speak`, item mà `ma4`, mode `any`, 2 tries). Tone 4 analysis does not exist yet (M3.3), so this step gives no tone verdict.
   - **Instruction:** “Say mà. Start high and drop.”
   - **Items:** mà `ma4` (tone 4).
   - **Correct answer:** any voice attempt counts; the app only hears that the voice was there.
   - **If right:** “Heard you. The story goes on.” It never says the tone was correct.
   - **If wrong / adjust:** none yet (no tone verdict). The tip stays on screen: “Start higher and drop.”
   - **If not heard:** “I did not hear you. That is not a mistake: try again, or use No mic.” No try is used.
   - **No mic:** always available; continues without a review event.
   - **Audio needed:** `ma4` **[missing]**.
4. **Common mistake.** Tuántuan: “A common mistake is starting too low, so the fall is short and weak. Start high and let your voice drop all the way.” (2 sentences)
5. **Exercise 1.7.5 — Flat or falling?**
   - **Format:** listen and choose (`listen_choose`), 2 choices, 6 rounds, marks and colours visible. Prompt pool: 3 × `ma1`, 3 × `ma4`, shuffled.
   - **Instruction:** “Listen. Tap the syllable you hear.”
   - **Choices:** `mā` (`ma1`, tone 1, high and flat), `mà` (`ma4`, tone 4, falling).
   - **Correct answers:** every `ma1` → `mā`; every `ma4` → `mà`.
   - **If right:** “Yes — mā stays flat: tone 1.” / “Yes — mà falls: tone 4.”
   - **If wrong — every wrong choice:**
     | Heard | Chose | Feedback |
     | --- | --- | --- |
     | `mā` | `mà` | “You chose mà (tone 4, falling). This one is mā (tone 1, high and flat). Listen: mā … mà.” |
     | `mà` | `mā` | “You chose mā (tone 1, high and flat). This one is mà (tone 4, falling). Listen: mà … mā.” |
   - **Audio needed:** `ma1`, `ma4` **[both missing]**.

#### 1.8 The neutral tone

**Setting:** baggage hall. **Required:** Tuántuan, audio.

1. **Explanation.** Tuántuan: “Some syllables are short and light, with no tone mark. We call this the neutral tone. Listen: ma.” (3 sentences) Audio: `ma5` **[missing]**.
2. **Listen.** Tuántuan: “Listen again: ma. Quick and soft, like a light tap.” (2 sentences) Audio: `ma5` **[missing]**.
3. **Exercise 1.8.3 — Say ma, short and light (not assessed).**
   - **Format:** speak (`speak`, item ma `ma5`, mode `any`, 1 try). Neutral duration is not assessed yet (M3.3).
   - **Instruction:** “Say ma, short and light.”
   - **Items:** ma `ma5` (neutral, no tone mark).
   - **Correct answer:** any voice attempt counts.
   - **If right:** “Heard you. The story goes on.” It never says the tone was correct.
   - **If wrong:** none (not assessed).
   - **No mic:** always available.
   - **Audio needed:** `ma5` **[missing]**.
4. **Common mistake.** Tuántuan: “A common mistake is giving the neutral tone a full tone, so it sounds long and strong. Keep it short and soft.” (2 sentences)
5. **Exercise 1.8.5 — Full tone or light?**
   - **Format:** listen and choose (`listen_choose`), 2 choices, 6 rounds, marks and colours visible. Prompt pool: 3 × `ma1`, 3 × `ma5`, shuffled.
   - **Instruction:** “Listen. Tap the one you hear: a full tone, or the short, light tone?”
   - **Choices:** `mā` (`ma1`, tone 1, high and flat), `ma` (`ma5`, neutral, short and light).
   - **Correct answers:** every `ma1` → `mā`; every `ma5` → `ma`.
   - **If right:** “Yes — mā is high and flat: tone 1.” / “Yes — ma is short and light: the neutral tone.”
   - **If wrong — every wrong choice:**
     | Heard | Chose | Feedback |
     | --- | --- | --- |
     | `mā` | `ma` | “You chose ma (neutral, short and light). This one is mā (tone 1, high and flat). Listen: mā … ma.” |
     | `ma` | `mā` | “You chose mā (tone 1, high and flat). This one is ma (neutral, short and light). Listen: ma … mā.” |
   - **Audio needed:** `ma1`, `ma5` **[both missing]**.

**Block 3 recap (short card, 10 s).** “Tone 3 goes low; tone 4 falls from high to low. The neutral tone is short and light, with no mark.” (2 sentences)

### Block 4 — Telling tones apart (6 min)

**Goal:** compare tones in pairs, trace tones 2 and 4, then recognise all four tones with marks as a hint and by ear only.

#### 1.9 Tone pairs

**Setting:** baggage carousel. **Required:** audio, two choices per pair.

1. **Pair 1: tone 2 or tone 3?** Tuántuan: “Tone 2 climbs; tone 3 stays low. Listen for the climb in má, and the low bottom in mǎ.” (2 sentences)
   - **Exercise 1.9.1 — má or mǎ?**
     - **Format:** listen and choose (`listen_choose`), 2 choices, 6 rounds, marks and colours visible. Prompt pool: 3 × `ma2`, 3 × `ma3`, shuffled.
     - **Instruction:** “Listen. Tap the syllable you hear.”
     - **Choices:** `má` (`ma2`, tone 2, rising), `mǎ` (`ma3`, tone 3, low).
     - **Correct answers:** every `ma2` → `má`; every `ma3` → `mǎ`.
     - **If right:** “Yes — má climbs: tone 2.” / “Yes — mǎ stays low: tone 3.”
     - **If wrong — every wrong choice:**
       | Heard | Chose | Feedback |
       | --- | --- | --- |
       | `má` | `mǎ` | “You chose mǎ (tone 3, low). This one is má (tone 2, rising). Listen: má … mǎ.” |
       | `mǎ` | `má` | “You chose má (tone 2, rising). This one is mǎ (tone 3, low). Listen: mǎ … má.” |
     - **Audio needed:** `ma2`, `ma3` **[both missing]**.
2. **Pair 2: tone 1 or tone 4?** Tuántuan: “Tone 1 stays high and flat; tone 4 drops sharply. Listen for the drop.” (2 sentences)
   - **Exercise 1.9.2 — mā or mà?**
     - **Format:** listen and choose (`listen_choose`), 2 choices, 6 rounds, marks and colours visible. Prompt pool: 3 × `ma1`, 3 × `ma4`, shuffled.
     - **Instruction:** “Listen. Tap the syllable you hear.”
     - **Choices:** `mā` (`ma1`, tone 1, high and flat), `mà` (`ma4`, tone 4, falling).
     - **Correct answers:** every `ma1` → `mā`; every `ma4` → `mà`.
     - **If right:** “Yes — mā stays flat: tone 1.” / “Yes — mà drops: tone 4.”
     - **If wrong — every wrong choice:**
       | Heard | Chose | Feedback |
       | --- | --- | --- |
       | `mā` | `mà` | “You chose mà (tone 4, falling). This one is mā (tone 1, high and flat). Listen: mā … mà.” |
       | `mà` | `mā` | “You chose mā (tone 1, high and flat). This one is mà (tone 4, falling). Listen: mà … mā.” |
     - **Audio needed:** `ma1`, `ma4` **[both missing]**.
3. **Pair 3: tone 1 or tone 3?** Tuántuan: “Tone 1 stays high; tone 3 sits low. High or low — that is the difference.” (2 sentences)
   - **Exercise 1.9.3 — mā or mǎ?**
     - **Format:** listen and choose (`listen_choose`), 2 choices, 6 rounds, marks and colours visible. Prompt pool: 3 × `ma1`, 3 × `ma3`, shuffled.
     - **Instruction:** “Listen. Tap the syllable you hear.”
     - **Choices:** `mā` (`ma1`, tone 1, high and flat), `mǎ` (`ma3`, tone 3, low).
     - **Correct answers:** every `ma1` → `mā`; every `ma3` → `mǎ`.
     - **If right:** “Yes — mā stays high: tone 1.” / “Yes — mǎ sits low: tone 3.”
     - **If wrong — every wrong choice:**
       | Heard | Chose | Feedback |
       | --- | --- | --- |
       | `mā` | `mǎ` | “You chose mǎ (tone 3, low). This one is mā (tone 1, high and flat). Listen: mā … mǎ.” |
       | `mǎ` | `mā` | “You chose mā (tone 1, high and flat). This one is mǎ (tone 3, low). Listen: mǎ … mā.” |
     - **Audio needed:** `ma1`, `ma3` **[both missing]**.
4. **Exercise 1.9.4 — Trace tone 2 and tone 4.**
   - **Format:** two trace steps in a row (`trace`).
   - **Instruction:** “Trace the rising line. Tap má to hear it while you draw.” then “Trace the falling line. Tap mà to hear it while you draw.”
   - **Items:** step 1: audio `ma2`, shape `rise`; step 2: audio `ma4`, shape `fall`.
   - **Correct answer:** step 1: a rising line; step 2: a falling line.
   - **If right:** “Nice and steady.” / “Firm and steady.”
   - **If wrong:** “Start in the middle and climb.” / “Start high and drop.” The guide is shown again; not counted as a mistake.
   - **Audio needed:** `ma2`, `ma4` **[both missing]**.
5. **Exercise 1.9.5 — Say mǎ (not assessed yet).**
   - **Format:** speak (`speak`, item mǎ `ma3`, mode `any`, 2 tries). Tone 3 analysis does not exist yet (M3.3), so this step gives no tone verdict.
   - **Instruction:** “Say mǎ. Go low and stay low.”
   - **Items:** mǎ `ma3` (tone 3).
   - **Correct answer:** any voice attempt counts.
   - **If right:** “Heard you. The story goes on.” It never says the tone was correct.
   - **If wrong:** none yet (no tone verdict). The tip stays on screen: “Go lower.”
   - **No mic:** always available; continues without a review event.
   - **Audio needed:** `ma3` **[missing]**.

#### 1.10 Find your suitcase: marks and colours as a hint

**Setting:** baggage carousel with four suitcases. **Required:** four labelled suitcases, shuffled order.

1. **Tuántuan:** “Now all four tones. The marks and colours are there to help you. Tap the suitcase you hear.” (3 sentences)
2. **Exercise 1.10.2 — All four tones, with a hint.**
   - **Format:** listen and choose (`listen_choose`), 4 choices, 8 rounds, marks and colours visible (`colours: always`). Prompt pool: 2 × `ma1`, 2 × `ma2`, 2 × `ma3`, 2 × `ma4`, shuffled.
   - **Instruction:** “Listen. Tap the syllable you hear.”
   - **Choices:** `mā` (`ma1`, tone 1, high and flat), `má` (`ma2`, tone 2, rising), `mǎ` (`ma3`, tone 3, low), `mà` (`ma4`, tone 4, falling).
   - **Correct answers:** every `ma1` → `mā`; every `ma2` → `má`; every `ma3` → `mǎ`; every `ma4` → `mà`.
   - **If right:** “Yes — mā, tone 1: high and flat.” / “Yes — má, tone 2: rising.” / “Yes — mǎ, tone 3: low.” / “Yes — mà, tone 4: falling.”
   - **If wrong — every possible wrong choice:**
     | Heard | Chose | Feedback |
     | --- | --- | --- |
     | `mā` | `má` | “You chose má (tone 2, rising). This one is mā (tone 1, high and flat). Listen: mā … má.” |
     | `mā` | `mǎ` | “You chose mǎ (tone 3, low). This one is mā (tone 1, high and flat). Listen: mā … mǎ.” |
     | `mā` | `mà` | “You chose mà (tone 4, falling). This one is mā (tone 1, high and flat). Listen: mā … mà.” |
     | `má` | `mā` | “You chose mā (tone 1, high and flat). This one is má (tone 2, rising). Listen: má … mā.” |
     | `má` | `mǎ` | “You chose mǎ (tone 3, low). This one is má (tone 2, rising). Listen: má … mǎ.” |
     | `má` | `mà` | “You chose mà (tone 4, falling). This one is má (tone 2, rising). Listen: má … mà.” |
     | `mǎ` | `mā` | “You chose mā (tone 1, high and flat). This one is mǎ (tone 3, low). Listen: mǎ … mā.” |
     | `mǎ` | `má` | “You chose má (tone 2, rising). This one is mǎ (tone 3, low). Listen: mǎ … má.” |
     | `mǎ` | `mà` | “You chose mà (tone 4, falling). This one is mǎ (tone 3, low). Listen: mǎ … mà.” |
     | `mà` | `mā` | “You chose mā (tone 1, high and flat). This one is mà (tone 4, falling). Listen: mà … mā.” |
     | `mà` | `má` | “You chose má (tone 2, rising). This one is mà (tone 4, falling). Listen: mà … má.” |
     | `mà` | `mǎ` | “You chose mǎ (tone 3, low). This one is mà (tone 4, falling). Listen: mà … mǎ.” |
   - **Audio needed:** `ma1`, `ma2`, `ma3`, `ma4` **[all missing]**.

#### 1.11 By ear only

**Setting:** baggage carousel. **Required:** four answer buttons without colours or tone marks until the answer.

1. **Tuántuan:** “This time there are no marks or colours to help. Listen and choose the tone you hear. After you answer, the mark is revealed.” (3 sentences)
2. **Exercise 1.11.2 — All four tones, by ear only.**
   - **Format:** listen and choose (`listen_choose`), 4 choices, 8 rounds, colours and tone marks only after the answer (`colours: after_answer`). Prompt pool: 2 × `ma1`, 2 × `ma2`, 2 × `ma3`, 2 × `ma4`, shuffled.
   - **Instruction:** “Listen. Tap the tone you hear.”
   - **Choices before the answer:** “Tone 1 — high and flat”, “Tone 2 — rising”, “Tone 3 — low”, “Tone 4 — falling”. No tone mark and no tone colour before the answer.
   - **After the answer:** reveal the syllable with its tone mark and colour (`mā`, `má`, `mǎ`, `mà`).
   - **Correct answers:** every `ma1` → Tone 1; every `ma2` → Tone 2; every `ma3` → Tone 3; every `ma4` → Tone 4.
   - **If right:** “Yes — mā, tone 1: high and flat.” / “Yes — má, tone 2: rising.” / “Yes — mǎ, tone 3: low.” / “Yes — mà, tone 4: falling.” The revealed syllable keeps its mark and colour.
   - **If wrong — every possible wrong choice:**
     | Heard | Chose | Feedback |
     | --- | --- | --- |
     | `mā` | Tone 2 | “You chose tone 2 (rising). This one is mā, tone 1: high and flat. Listen: mā … má.” |
     | `mā` | Tone 3 | “You chose tone 3 (low). This one is mā, tone 1: high and flat. Listen: mā … mǎ.” |
     | `mā` | Tone 4 | “You chose tone 4 (falling). This one is mā, tone 1: high and flat. Listen: mā … mà.” |
     | `má` | Tone 1 | “You chose tone 1 (high and flat). This one is má, tone 2: rising. Listen: má … mā.” |
     | `má` | Tone 3 | “You chose tone 3 (low). This one is má, tone 2: rising. Listen: má … mǎ.” |
     | `má` | Tone 4 | “You chose tone 4 (falling). This one is má, tone 2: rising. Listen: má … mà.” |
     | `mǎ` | Tone 1 | “You chose tone 1 (high and flat). This one is mǎ, tone 3: low. Listen: mǎ … mā.” |
     | `mǎ` | Tone 2 | “You chose tone 2 (rising). This one is mǎ, tone 3: low. Listen: mǎ … má.” |
     | `mǎ` | Tone 4 | “You chose tone 4 (falling). This one is mǎ, tone 3: low. Listen: mǎ … mà.” |
     | `mà` | Tone 1 | “You chose tone 1 (high and flat). This one is mà, tone 4: falling. Listen: mà … mā.” |
     | `mà` | Tone 2 | “You chose tone 2 (rising). This one is mà, tone 4: falling. Listen: mà … má.” |
     | `mà` | Tone 3 | “You chose tone 3 (low). This one is mà, tone 4: falling. Listen: mà … mǎ.” |
   - **Audio needed:** `ma1`, `ma2`, `ma3`, `ma4` **[all missing]**.

**Block 4 recap (short card, 10 s).** “You compared the tones in pairs and traced tones 2 and 4. You recognised all four with the marks, and then by ear alone.” (2 sentences)

### Block 5 — Vowels, words and goodbye (6 min)

**Goal:** say the vowels a, o, e and the lesson words 你好, 妈妈, 爸爸; recap, review and collect the passport stamp.

#### 1.12 The vowels a, o, e

**Setting:** baggage carousel. **Required:** audio buttons.

1. **a.** Tuántuan: “This is a. Open your mouth wide, like the a in ‘father’. Tap Play to hear ā.” (3 sentences) Audio: `a1`.
   - **Exercise 1.12.1 — Say ā (imitate).**
     - **Format:** speak (`speak`, item ā `a1`, mode `tone`, 2 tries). Tone 1 is assessed.
     - **Instruction:** “Say ā. Open your mouth wide and keep it high and flat.”
     - **Items:** ā `a1` (tone 1).
     - **Correct answer:** a high, flat tone 1 on a.
     - **If right:** “High and flat: that is tone 1.”
     - **If wrong / adjust:** “Keep it high and flat. Don’t let it drop.”
     - **If not heard:** “I did not hear you. That is not a mistake: try again, or use No mic.” No try is used.
     - **No mic:** always available; continues without a review event.
     - **Audio needed:** `a1` (in manifest).
2. **o.** Tuántuan: “This is o. Round your lips, like the o in ‘more’. Tap Play to hear ō.” (3 sentences) Audio: `o1`.
   - **Exercise 1.12.2 — a or o?**
     - **Format:** listen and choose (`listen_choose`), 2 choices, 6 rounds, marks and colours visible. Prompt pool: 3 × `a1`, 3 × `o1`, shuffled.
     - **Instruction:** “Listen. Tap the vowel you hear.”
     - **Choices:** `ā` (`a1`), `ō` (`o1`).
     - **Correct answers:** every `a1` → `ā`; every `o1` → `ō`.
     - **If right:** “Yes — ā, with an open mouth.” / “Yes — ō, with round lips.”
     - **If wrong — every wrong choice:**
       | Heard | Chose | Feedback |
       | --- | --- | --- |
       | `ā` | `ō` | “You chose ō (o, round lips). This one is ā (a, open mouth). Listen: ā … ō.” |
       | `ō` | `ā` | “You chose ā (a, open mouth). This one is ō (o, round lips). Listen: ō … ā.” |
     - **Audio needed:** `a1`, `o1` (both in manifest).
3. **e.** Tuántuan: “This is e. Say it far back in the mouth, with your lips unrounded. Tap Play to hear ē.” (3 sentences) Audio: `e1`.
   - **Exercise 1.12.3 — Trace ē.**
     - **Format:** trace (`trace`, shape `flat`).
     - **Instruction:** “Trace the flat line. Tap ē to hear it while you draw.”
     - **Items:** audio `e1`.
     - **Correct answer:** a level line (flat shape).
     - **If right:** “Nice and steady.”
     - **If wrong:** “Keep the line level, like the voice.” The guide is shown again; not counted as a mistake.
     - **Audio needed:** `e1` (in manifest).
   - **Exercise 1.12.4 — Say ē (imitate).**
     - **Format:** speak (`speak`, item ē `e1`, mode `tone`, 2 tries). Tone 1 is assessed.
     - **Instruction:** “Say ē. Far back, lips unrounded, high and flat.”
     - **Items:** ē `e1` (tone 1).
     - **Correct answer:** a high, flat tone 1 on e.
     - **If right:** “High and flat: that is tone 1.”
     - **If wrong / adjust:** “Keep it high and flat. Don’t let it drop.”
     - **If not heard:** “I did not hear you. That is not a mistake: try again, or use No mic.” No try is used.
     - **No mic:** always available; continues without a review event.
     - **Audio needed:** `e1` (in manifest).

#### 1.13 The lesson words: 你好, 妈妈, 爸爸

**Setting:** the phone by the exit. **Required:** a phone, audio.

1. **你好.** Tuántuan: “This is 你好: nǐ hǎo, hello.” (1 sentence) Audio: `ni3_hao3` **[missing]**.
2. **A small note about 你好.** Tuántuan: “You hear ní hǎo. That is normal. We explain why in lesson 11.” (3 sentences) Audio: `ni3_hao3` **[missing]**.
3. **妈妈.** Tuántuan: “This is 妈妈: māma, mum. The second syllable is short and light: ma.” (2 sentences) Audio: `ma1_ma5` (in manifest).
4. **爸爸.** Tuántuan: “This is 爸爸: bàba, dad. The second syllable is short and light: ba.” (2 sentences) Audio: `ba4_ba5` (in manifest).
5. **Exercise 1.13.5 — Who is calling?**
   - **Format:** listen and choose (`listen_choose`), 3 choices, 6 rounds. Prompt pool: 2 × `ni3_hao3`, 2 × `ma1_ma5`, 2 × `ba4_ba5`, shuffled.
   - **Instruction:** “Listen. Tap the word you hear.”
   - **Choices:** 你好 (`ni3_hao3`), 妈妈 (`ma1_ma5`), 爸爸 (`ba4_ba5`).
   - **Correct answers:** every `ni3_hao3` → 你好; every `ma1_ma5` → 妈妈; every `ba4_ba5` → 爸爸.
   - **If right:** “Yes — nǐ hǎo, hello.” / “Yes — māma, mum.” / “Yes — bàba, dad.”
   - **If wrong — every possible wrong choice:**
     | Heard | Chose | Feedback |
     | --- | --- | --- |
     | 你好 | 妈妈 | “You chose 妈妈 māma (mum). This one is 你好 nǐ hǎo (hello), heard ní hǎo. Listen: nǐ hǎo … māma.” |
     | 你好 | 爸爸 | “You chose 爸爸 bàba (dad). This one is 你好 nǐ hǎo (hello), heard ní hǎo. Listen: nǐ hǎo … bàba.” |
     | 妈妈 | 你好 | “You chose 你好 nǐ hǎo (hello). This one is 妈妈 māma (mum): the first syllable is high and flat. Listen: māma … nǐ hǎo.” |
     | 妈妈 | 爸爸 | “You chose 爸爸 bàba (dad): the first syllable falls. This one is 妈妈 māma (mum): the first syllable is high and flat. Listen: māma … bàba.” |
     | 爸爸 | 你好 | “You chose 你好 nǐ hǎo (hello). This one is 爸爸 bàba (dad): the first syllable falls. Listen: bàba … nǐ hǎo.” |
     | 爸爸 | 妈妈 | “You chose 妈妈 māma (mum): the first syllable is high and flat. This one is 爸爸 bàba (dad): the first syllable falls. Listen: bàba … māma.” |
   - **Audio needed:** `ni3_hao3` **[missing]**, `ma1_ma5`, `ba4_ba5` (in manifest).
6. **Exercise 1.13.6 — Say the words (not assessed).**
   - **Format:** three speak steps in a row (`speak`, mode `any`, 1 try each): 你好, 妈妈, 爸爸.
   - **Instruction:** “Say hello: nǐ hǎo.” / “Say mum: māma.” / “Say dad: bàba.”
   - **Items:** 你好 (`ni3_hao3`), 妈妈 (`ma1_ma5`), 爸爸 (`ba4_ba5`).
   - **Correct answer:** any voice attempt counts; the app cannot judge words yet.
   - **If right:** “Heard you. The story goes on.” It never says the word was correct.
   - **If wrong:** none (not assessed).
   - **No mic:** always available on each step.
   - **Audio needed:** `ni3_hao3` **[missing]**, `ma1_ma5`, `ba4_ba5` (in manifest).

#### 1.14 Recap, review and passport

**Setting:** the exit. **Required:** exit door, review, passport.

1. **Recap.** Tuántuan: “You can hear four tones: high and flat, rising, low, falling. You can say a, o, e and the words 你好, 妈妈, 爸爸. You are ready for the subway.” (3 sentences)
2. **Exercise 1.14.2 — Review (no score, no blocking).**
   - **Format:** review (`review`, min 4, max 8), 6 exercises. Queue items come first; the format changes from the lesson; fill up to 6 from missed items, then at random. Every item was taught in this lesson.
   - **Instruction:** shown per exercise: “Listen and choose the tone”, “Listen and choose the syllable”, “Trace the line”, “Say it”, “Listen and choose the word”, “Listen and choose the vowel”.
   - **Exercise mix (suggested; the generator may reorder):**
     1. **By ear only.** Listen and choose the tone (4 choices, no marks or colours before the answer; audio `ma2` → Tone 2, reveal `má`). Feedback: use the wrong-answer table of 1.11.2. Audio: `ma2`.
     2. **With marks.** Listen and choose the syllable (4 choices `mā`, `má`, `mǎ`, `mà`, marks and colours visible; audio `ma3` → `mǎ`). Feedback: use the wrong-answer table of 1.10.2. Audio: `ma3`.
     3. **Trace.** Trace the low line; tap `mǎ` to hear it while you draw (shape `dip`). Audio: `ma3`.
     4. **Say it.** Say `mā` (item `ma1`, tone 1, 2 tries, No mic). Audio: `ma1`.
     5. **Word.** Listen and choose the word (3 choices: 你好, 妈妈, 爸爸; audio `ba4_ba5` → 爸爸). Feedback: use the wrong-answer table of 1.13.5. Audio: `ba4_ba5`.
     6. **Vowel.** Listen and choose the vowel (3 choices `ā`, `ō`, `ē`; audio `e1` → `ē`). Feedback: the 1.12.2 table, extended to `ē` with the same pattern (“You chose ā (a, open mouth). This one is ē (e, far back, lips unrounded). Listen: ē … ā.”). Audio: `e1`.
   - **Feedback:** same rules as the lesson. Right answers name the tone or word; wrong answers explain the difference, then play the correct sound and the chosen one. No score is shown.
   - **Audio needed:** `ma1`, `ma2`, `ma3`, `ma4` **[all missing]**, `ba4_ba5`, `e1` (in manifest).
3. **Passport.** Stamps the new items and sends them to spaced repetition:
   - **Sounds:** ā, ō, ē, mā, má, mǎ, mà, ma.
   - **Words:** 你好 nǐ hǎo, 妈妈 māma, 爸爸 bàba.
   - No score; the stamp is the reward.

**Block 5 recap (short card, 10 s).** “You said the vowels a, o, e and the words 你好, 妈妈, 爸爸. The passport stamp is yours; next stop: the subway.” (2 sentences)

**Audio for this lesson.** Existing in the manifest and downloaded: `a1`, `o1`, `e1`, `ma1_ma5`, `ba4_ba5`. To add from the approved source: `ma1`, `ma2`, `ma3`, `ma4`, `ma5`. To record: `ni3_hao3`.

## Lesson 2: The Subway

Goal: i, u, ü and b, p, m, f. Words: 不 bù (no), 一 yī (one), 五 wǔ (five).

### 2.1 Three mouth shapes

**Required:** a mirror in the train window, 3 large buttons: i, u, ü.

1. Audio i (smile), u (round lips), ü (say i, then round your lips without moving your tongue).
2. Player hears 8 sounds and taps the matching mouth: i, ü, u, i, u, ü, ü, i.
3. Player says ī, ū, ǖ.

### 2.2 The ticket machine

**Required:** two wheels (initials b p m f, finals a o i u) and a tone selector.

1. Tuántuan: “Initial + final + tone makes a syllable.”
2. Player builds, after audio: bā, mǐ, fù, pó.
3. Impossible pairs (fi): the wheel bounces back with “Chinese doesn’t use this one.”

### 2.3 The paper test

**Required:** a paper ticket held before the mouth, mic.

1. Tuántuan: “p blows the ticket. b doesn’t. b is like the p in *spy*, p like the p in *pie*.”
2. Listen and choose: bā/pā, bó/pó, bǐ/pǐ, bù/pù.
3. Player says bā then pā. The ticket moves only on a detected burst. This step is never counted as a mistake.

### 2.4 Which platform?

**Required:** platforms 1 and 5 with signs 一 and 五.

1. Audio: “yī” and “wǔ”. Tuántuan: “i alone is written yi. u alone is written wu.”
2. Four announcements: walk to the right platform.
3. Player says the platform number aloud.

### 2.5 The crowded seat

**Required:** a passenger pointing at a seat, two replies.

1. Passenger taps the seat. Audio: “好?” Tuántuan: “好 means good, OK here.”
2. Seat free: player answers **好**. Seat taken by a bag: player answers **不** (bù). Three rounds.

### 2.6 Route map

**Required:** keyboard with b p m f a o i u ü and 1 to 4.

- Dictation of station codes: bǎ, mí, pù, fó, mǔ. Then Review and Passport.

## Lesson 3: The Hutong

Goal: d, t, n, l and the puff of air. Words: 大 dà (big), 他 tā (he).

### 3.1 The courtyard gate

**Setting:** grey alley (free choice). **Required:** 4 doors marked d, t, n, l.

1. A neighbour calls a syllable from behind a door: de, te, ne, le.
2. Eight draws: knock on the matching door.

### 3.2 The candle

**Required:** candle, mic.

1. Tuántuan: “t makes the flame shake. d leaves it calm.”
2. Listen and choose: dā/tā, dì/tì, dù/tù, dè/tè.
3. Player says dā then tā. The flame reacts to the burst. Not assessed.

### 3.3 Big or small bowl?

**Required:** vendor, one big and one small bowl.

1. Vendor: “大?” Tuántuan: “大 means big.”
2. Player answers **大** for the big bowl or **不** for no. Three rounds.

### 3.4 Who took the bike?

**Required:** three neighbours, one of them a man with the bike.

1. Audio: “他!” Player taps the right person.
2. Player points at him and says **他**.

### 3.5 Door numbers

**Required:** builder wheels d t n l + a e i u ü.

- Build after audio: nǐ, lǜ, dú, tè. Then type: nǚ, là, dǐ, tǔ.
- Then Review and Passport.

## Lesson 4: Jingshan Park

Goal: g, k, h and ai, ei, ao, ou. Words: 好 hǎo (good), 狗 gǒu (dog).

### 4.1 Stone steps

**Required:** staircase, 4 stones per step: ai, ei, ao, ou.

1. Audio one final, the player steps on its stone. Eight steps.
2. Tuántuan: “Glide from the first vowel into the second. One sound, not two.”

### 4.2 Echo at the pavilion

**Required:** mic, echo effect.

1. Player repeats gāi, kāi, hěi, gǎo, kǒu.
2. The echo plays the model after each try.
3. Listen and choose: gāi/kāi, gǎo/kǎo, gòu/kòu.

### 4.3 The lost dog

**Required:** owner, 3 animals hidden in bushes, one dog.

1. Owner: “狗! 狗!” Player follows the barking and taps the dog.
2. Player calls **狗**. A rising or falling tone makes the dog tilt its head: “Low, like the barrier.”
3. Owner: “好!” Player replies **好**.

### 4.4 Tone pairs on the summit

**Required:** city view (free choice), pairs of coloured lanterns.

- Audio: hǎo gǒu, dà gǒu, bù hǎo, tā hǎo. Player lights the two tone colours in order.

### 4.5 Postcard

- Type after audio: gǒu, hǎo, kāi, hēi. Explain: the mark goes on a, else on o or e. Then Review and Passport.

## Lesson 5: The Temple of Heaven

Goal: j, q, x and ü spelling. Words: 七 qī (seven), 去 qù (to go).

### 5.1 The smiling sounds

**Required:** side view of a mouth.

1. Tuántuan: “Tongue tip down behind your lower teeth, and smile.”
2. Audio and repeat: jī, qī, xī.
3. Six listening draws among j, q, x.

### 5.2 The hidden dots

**Required:** the letter ü with two dots that can be dragged.

1. ü meets j, q or x: the dots fall off. Audio stays ü.
2. Player sorts cards into “sounds u” or “sounds ü”: ju, qu, xu, bu, du, lu, lü, nü.
3. Tuántuan: “After j, q, x, a written u is always ü. n and l keep the dots.”

### 5.3 Echo Wall

**Required:** curved wall, two characters at each end.

1. A child whispers: “去?” Tuántuan: “去 means go. Want to go?”
2. Player answers **去** or **不去**, then walks that way. Both are correct; “不去” makes Tuántuan insist once.

### 5.4 Seven pillars

**Required:** 7 stones to tap.

- Audio “七”. Player taps until seven, then says **七**. A wrong count restarts the taps only.

### 5.5 Temple ticket

- Type after audio: jī, qù, xǔ, lǜ. Typing “jü” auto-corrects to “ju” with the dot animation. Then Review and Passport.

## Lesson 6: Tian’anmen Square

Goal: use the chapter in one story. Words: 你 nǐ (you), 谢谢 xièxie (thank you), 再见 zàijiàn (goodbye). Learn the last two as whole sounds; their finals come later.

### 6.1 The kite

**Required:** a woman, a kite stuck on a post.

1. Woman: “你好!” Player replies.
2. Player frees the kite. Woman: “谢谢!” Tuántuan explains. Player repeats **谢谢**.

### 6.2 Family photo

**Required:** a family holding out a phone.

1. Child calls “妈妈” or “爸爸”. Player taps the right parent (3 draws).
2. Father: “好?” Player takes the photo and answers **好**.
3. Family: “谢谢!” The player simply waves; the usual reply comes in a later lesson. No answer needed beyond **the wave**.

### 6.3 Where is the dog?

**Required:** the dog from lesson 4 and its owner.

1. Owner: “狗?” Player taps the big dog after hearing “大狗”.
2. Player says **他** while pointing at the owner.

### 6.4 Goodbye

**Required:** sunset (free choice), 3 bubbles: 你好, 谢谢, 再见.

1. Each of 3 characters says a line. Player picks the right bubble and says it.
2. Tuántuan: “再见, Beijing! Next stop: Tianjin.”

### 6.5 Chapter review

- 10 exercises drawn from all chapter queues, weakest items first: at least 3 listening, 3 speaking, 2 typing.
- Passport: the Beijing stamp. No score.

## Technical sheet (whole chapter)

### Stack on Cloudflare

| Need | Solution |
| --- | --- |
| Web page and API | Workers with static assets |
| Lessons, accounts, progress | D1 |
| Audio, images, animations | R2 |
| Offline cache | Service Worker |
| Local progress | IndexedDB, synced to D1 |
| Spaced repetition | ts-fsrs |

### Scene types

| Type | Used in | Key parameters |
| --- | --- | --- |
| dialogue | all | speaker, text, audio, replies |
| calibration | 1.2 | range stored per user |
| tone\_trace | 1.3 to 1.6 | shape, target |
| listen\_choose | most lessons | prompt audio, choices, rounds, show\_colors |
| speak | most lessons | target, max\_tries, assessed |
| puff\_test | 2.3, 3.2 | minimal pair, never assessed |
| build\_syllable | 2.2, 3.5 | initials, finals, tones, invalid pairs |
| sort\_cards | 5.2 | cards, two bins |
| tap\_world | 3.4, 4.3, 5.4 | hotspots, correct target |
| pinyin\_input | 1.8, 2.6, 3.5, 4.5, 5.5 | targets, ü key |
| review | end of lessons | count, mix, source queue |
| summary | end of lessons | new items |

### Components

- Scene engine reading JSON, resuming at the last scene.
- Review queue and exercise generator.
- Accessibility: tone marks, subtitles, no-mic path, touch and mouse.

### Voice analysis

1. Microphone through `getUserMedia` (HTTPS), after a user tap.
2. Pitch with `pitchy` or YIN, remove silence and unreliable frames.
3. Convert to semitones, normalise with the calibration.
4. Compare shape: flat, rising, low, falling. Neutral tone: mostly duration.
5. Result: pass, adjust, or not heard.

This judges tones only. It does not check initials or vowels: the puff test is a rough loudness-burst effect. Tune thresholds with real beginners and several phones.

### Audio to produce

Record isolated syllables with a native speaker if possible. Files: `zh/<pinyin><tone>.mp3`, slow versions with `_slow`, ü written `v`.

| Lesson | Audio |
| --- | --- |
| 1 | a o e in 4 tones; 你好, 妈妈, 爸爸, 好 |
| 2 | i u ü; ba pa bo po bi pi bu pu pairs; mi, fu, mu; 不, 一, 五 |
| 3 | de te ne le; da ta, di ti, du tu pairs; lü, nü; 大, 他 |
| 4 | gai kai hei gao kao kou gou; 好, 狗, tone pairs |
| 5 | ji qi xi ju qu xu; bu du lu lü nü; 七, 去, 不去 |
| 6 | 你, 谢谢, 再见, 大狗 |

Every spoken syllable needs the exact tone listed in its scene.

### Data format

```json
{
  "lesson_id": "hsk1-l02",
  "version": 1,
  "items": [
    {"id": "ba1", "kind": "syllable", "pinyin": "bā", "tone": 1, "audio": "zh/ba1.mp3"}
  ],
  "scenes": [
    {
      "id": "2.3",
      "type": "puff_test",
      "background": "free",
      "pairs": [["ba1", "pa1"]],
      "assessed": false,
      "next": "2.4"
    }
  ]
}
```

### D1 tables

| Table | Main fields |
| --- | --- |
| lessons | id, version, order, json |
| items | id, kind, hanzi, pinyin, tone, audio |
| progress | user\_id, lesson\_id, scene\_id, done |
| cards | user\_id, item\_id, skill, FSRS state, due |
| review\_log | user\_id, item\_id, date, rating |

One card per skill (listen, speak, write). Rating is set silently: missed = Again, second try = Hard, first try = Good.

### Privacy

Recordings are neither sent nor stored. Add a GDPR privacy page if you create accounts.
