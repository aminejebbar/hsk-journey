# Instructions for AI agents (shared)

## Read first
1. `docs/FEEDBACK.md` — player feedback from Dev A and Dev B. It overrides older text in the script and roadmap wherever they conflict.
2. `docs/TECH_SPEC.md`
3. `docs/ROADMAP.md`
4. The personal file of the developer you work for: `docs/agents/dev-a.md` or `docs/agents/dev-b.md`. If you do not know which, ask.
5. Open issues and draft pull requests, to see what the other developer is doing.

## Rules
- English only, except learning content.
- Work on one roadmap task at a time. State the task ID and your plan before editing.
- Start only on a task whose issue is free or assigned to your developer. For `packages/shared`, migrations, CI or dependencies, propose first.
- Pull before starting. Commit and push to the task branch after each working step; open a draft pull request early.
- Authentication is Clerk. Never write password or session code.
- Product rules that must never break: no score, no blocking, "not heard" is not a mistake, "No mic" always available, audio recordings never leave the device. Tone marks stay visible on pinyin, except that Chinese characters are shown first and their pinyin, tone mark and translation are revealed on tap (see `docs/FEEDBACK.md` and `docs/DECISIONS.md`).
- Never invent pinyin, tones, translations or audio. If unsure, mark `TODO(native-review)` and say so. Do not edit `docs/script/`; report problems in `docs/DECISIONS.md`.
- Check current official documentation for Cloudflare, Clerk and browser audio APIs instead of relying on memory.
- No secrets in code or logs. No new third-party service or tracker without approval.
- Validate all API input with the shared Zod schemas. Scope all data by the session user.
- Do not add UI polish before milestone M8.
- Never push to `main`, force-push, run production migrations or deploy production.

## Before saying a task is done
Run `pnpm check` (once M0 exists). Report what you ran, what failed and what you could not test, such as real-phone microphone behaviour.

## Handoff
End each pull request with: task ID, what changed, how to test, open points.
