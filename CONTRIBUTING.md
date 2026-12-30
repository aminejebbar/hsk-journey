# Contributing

Everything in this repository is written in English: code, comments, commits, issues, pull requests, docs. Chinese appears only as learning content.

## Setup (available after M0)
```
pnpm install
cp apps/api/.dev.vars.example apps/api/.dev.vars   # add your Clerk development keys
pnpm db:migrate:local
pnpm dev
pnpm check    # lint, types, tests, content validation
```

## Where we are
GitHub is the single source of truth for progress:
- **Issues:** one per task in `docs/ROADMAP.md`.
- **Milestones:** one per stage (M0 to M8), with a progress bar.
- **Project board:** Todo, In progress, Done.

First setup, once, with the GitHub CLI: `node scripts/create-issues.mjs --dry-run`, then run it without `--dry-run`. Then create a public Project board, add the issues, and turn on its "item closed → Done" workflow.

## Workflow
There are no fixed roles: anyone takes any free task.
1. `git switch main && git pull`.
2. Pick the lowest free issue of the current milestone, assign yourself, move it to "In progress".
3. Branch: `feat/M1.2-trace-step` (or `fix/…`, `docs/…`, `content/…`).
4. Commit and **push often**, at least at the end of each work session. Open a **draft pull request** after the first push so the other can follow.
5. Conventional Commits: `feat(web): add trace step`.
6. Keep pull requests small. Put `Closes #12` in the description so merging closes the issue.
7. The other developer reviews. No direct push to `main`. Squash merge.
8. After the other merges, update your branch: `git pull origin main`.

## Avoiding conflicts
- Check open draft pull requests before starting; do not take a task that edits the same files.
- Changes to `packages/shared` or database migrations get their own pull request, merged before dependent work.
- Never edit a migration already merged; add a new one.
- Only one person changes dependencies per pull request.

## Definition of done
- `pnpm check` passes; new logic has tests.
- Works on a phone width, with and without a microphone.
- No score shown, nothing blocks the player.
- Docs updated when behaviour or a decision changes.

## Content
Lessons live in `content/`. Every Chinese string has pinyin, spoken pinyin and audio. Add new audio with its source and license to the manifest and `NOTICE.md`.

## AI agents
You are responsible for what your agent writes: read the diff before opening a pull request. Agents follow `AGENTS.md` and your file in `docs/agents/`.

## Security
Never commit secrets. Report vulnerabilities privately through GitHub security advisories, not public issues.
