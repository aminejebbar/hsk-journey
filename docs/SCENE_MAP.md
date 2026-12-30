# Chapter 1 scene map

Step types are defined in section 5 of the [spec](TECH_SPEC.md). Script: [chapter-01](script/chapter-01.md).

| Scene | Steps | Notes |
| --- | --- | --- |
| 1.1 Arrival | say, speak(any) | First tap unlocks audio |
| 1.2 Calibration | say, calibrate | Privacy sentence before permission prompt |
| 1.3 Tone 1 | say, trace, speak(tone 1) | M1 slice |
| 1.4 Tone 2 | say, trace, speak(tone 2) | |
| 1.5 Tone 3 | say, trace, speak(tone 3) | Creaky voice accepted |
| 1.6 Tone 4 | say, trace, speak(any), speak(tone 4) | |
| 1.7 Suitcases | listen_choose | Shuffled; round B reveals colours after answer |
| 1.8 Form | input | Keys a o e 1 2 3 4 |
| 1.9 Call home | say, listen_choose, speak | Duration check |
| 1.10 Exit | listen_choose, speak(any), review, passport | |
| 2.1 Mouths | say, listen_choose, speak(tone 1) | |
| 2.2 Ticket machine | build | Only pairs with audio |
| 2.3 Paper test | listen_choose, speak(burst) | Never a mistake |
| 2.4 Platforms | listen_choose, speak(tone) | |
| 2.5 Seat | listen_choose, speak(tone) | Tap answer, then say it |
| 2.6 Route map | input, review, passport | |
| 3.1 Gate | listen_choose | |
| 3.2 Candle | listen_choose, speak(burst) | |
| 3.3 Bowls | listen_choose, speak(tone) | |
| 3.4 Bike | tap, speak(tone) | |
| 3.5 Door numbers | build, input, review, passport | |
| 4.1 Steps | listen_choose | |
| 4.2 Echo | speak, listen_choose | Play model after each try |
| 4.3 Lost dog | tap, speak(tone 3), speak(tone 3) | Head tilt on wrong tone |
| 4.4 Lanterns | listen_choose(ordered) | |
| 4.5 Postcard | input, review, passport | Mark placement tip |
| 5.1 Smiling sounds | say, speak(any), listen_choose | |
| 5.2 Hidden dots | drag, sort | |
| 5.3 Echo Wall | listen_choose, speak(tone) | Both answers correct |
| 5.4 Pillars | tap(count 7), speak(tone) | Wrong count resets taps only |
| 5.5 Ticket | input, review, passport | `jü` corrects to `ju` with animation |
| 6.1 Kite | speak(any), tap, speak(any) | |
| 6.2 Photo | listen_choose, speak(tone), tap | The wave is a tap |
| 6.3 Dog | tap, tap, speak(tone) | |
| 6.4 Goodbye | listen_choose, speak(any) | |
| 6.5 Review | review, passport | 10 exercises; Beijing stamp |

Every `speak` step has two tries and a "No mic" button.
