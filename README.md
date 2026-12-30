# HSK Journey (working name)

An open source, story-based web app for learning Mandarin Chinese. Each chapter is a city, each lesson is a place in it, and you live the scenes in first person with a panda companion, Tuántuan.

**Scope today:** HSK 1, starting with Chapter 1 (Beijing, first sounds).
**Status:** specification. No application code yet.

## Principles
- Sounds first: listening, tones and pinyin before vocabulary volume.
- No lesson score and no blocking. Mistakes come back later as exercises.
- Everything learned goes into spaced repetition, usable without replaying lessons.
- Voice is analysed on the device. Recordings are never sent or stored.
- Runs entirely on Cloudflare. No server to manage.

## Documentation
| Document | Content |
| --- | --- |
| [Technical specification](docs/TECH_SPEC.md) | Requirements, architecture, data, audio, voice, auth, costs |
| [Roadmap](docs/ROADMAP.md) | Task list by milestone |
| [Progress](https://github.com/aminejebbar/hsk-journey/milestones) | Live progress on GitHub |
| [Scene map](docs/SCENE_MAP.md) | How each Chapter 1 scene is implemented |
| [Open decisions](docs/DECISIONS.md) | Script issues to fix and choices to confirm |
| [HSK 1 curriculum](docs/CURRICULUM.md) | The 36 lessons |
| [Chapter 1 script](docs/script/chapter-01.md) | Source script |
| [Contributing](CONTRIBUTING.md) | Workflow, branches, reviews |
| [AI agent rules](AGENTS.md) | Shared rules, plus one file per developer in `docs/agents/` |

## Audio
`node scripts/fetch-audio.mjs` downloads the Chapter 1 recordings that exist in open datasets. See [NOTICE.md](NOTICE.md) for attribution and `content/chapter-01/audio-manifest.json` for what still has to be recorded.

## License
Code: MIT (`LICENSE`). Lesson content and script: CC BY-SA 4.0. Audio keeps its source license. Both choices are proposals until both authors agree (see decisions).
