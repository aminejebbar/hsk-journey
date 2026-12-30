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
