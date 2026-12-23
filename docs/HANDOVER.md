# Handover

Where Simplified DSA stands, where everything lives, and what is left. Written December 2026. For how the code works, start with the [README](../README.md).

## Where things live

| What | Where |
|---|---|
| Live site | https://dsa.tahmid.space (also `simplified-dsa.vercel.app`, which does not redirect yet) |
| Code | GitHub `tahmidbintaslim/Simplified-DSA`, branch `main`. Every merge to `main` deploys to production. |
| Hosting | Vercel project `simplified-dsa` (framework Next.js, functions in `sin1`) |
| Database | Neon project `royal-forest-17895030`: progress and the resource library |
| Sign-in | Clerk application on its **development** instance |
| Analytics | PostHog (only after the learner says yes), Cloudflare Web Analytics |
| Design | Figma: [Simplified DSA — Design system & screens](https://www.figma.com/design/AnshDtO190E6a1oxetid0D). Written guide: [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) |
| Content rules | [CONTENT_GUIDE.md](./CONTENT_GUIDE.md) |

## What is built

- 16 lessons in English and Bangla, from Big O to dynamic programming, each with a demo you drive, small widgets inside the text, and quizzes that explain every wrong option.
- A study panel on every lesson: contents, a JavaScript exercise runner (tests run in a Web Worker with a 2-second limit), the lesson's quizzes, and practice problems.
- A timed exam per section, a practice hub with 20 problem sites and 124 hand-picked problems, simulators with missions, search, saved progress, light and dark themes.
- An MCP endpoint (`/mcp`) and a Claude plugin in `plugin/`.

## Checks

- `pnpm test`: 81 unit tests. They pass on `main`.
- `pnpm build`: passes. CI also checks the plugin bundle is current (`pnpm build:plugin` before committing).
- `pnpm test:e2e`: browser tests. They need the two Clerk keys.
- **CI's browser tests fail on every pull request today**, because the repository has no `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` secrets. The job stops at its first step and says so. Add them under Settings → Secrets and variables → Actions (and again under Dependabot secrets for Dependabot's pull requests).

## Decisions waiting on the owner

1. **Clerk secrets in GitHub Actions**, as above. Nothing else turns the browser tests green.
2. **Clerk production instance.** The site runs on development keys, which show a "development" badge and have low limits. Creating the production instance can't be undone; it needs production keys in Vercel and Google OAuth credentials.
3. **`simplified-dsa.vercel.app`**: redirect it to `dsa.tahmid.space` or leave it.
4. **`NPMJS_TOKEN` and `GEMINI_API_KEY`** were added to the environment but nothing uses them. Remove them or say what they are for.
5. **PR #45 (Semgrep instead of CodeQL)** is open. Semgrep reports 8 findings in existing code: the lesson HTML set with `dangerouslySetInnerHTML` (the HTML comes from the repo's own Markdown, escaped at build time), the stepper's `insertAdjacentHTML` (the branch `review/stepper-dom-security` already rewrites it), and the hand-written `escapeHtml`. Either mark the trusted ones with `nosemgrep` and a reason, or keep CodeQL, which passes on `main` again.
6. **Dependabot pull requests** keep arriving (#47, #50–#54 at the time of writing). They are patch and minor bumps; merge them once CI is green.

## Known limitations

- Exam scores and solved exercises are not saved to the account (browser only).
- Exercises are JavaScript only, in a plain text area.
- The Bangla needs a native-speaker review.
- The MCP `trace_*` tools don't cover heaps, tries or dynamic programming.
- Firefox and Safari are tested only in CI, which is blocked by the missing secrets.
- Some older docs (`CSS_GUIDE`, `PUBLISHING`, `LEARNING_EXPERIENCE`, `LEETCODE_COMPANION`, `LANGUAGE_COMPARISON_GUIDE`, `SOURCES_AND_LEARNINGS`, `src/content/CURRICULUM.md`) predate the Next.js app and may be out of date. `README`, `CONTENT_GUIDE`, `CONTRIBUTING`, `STRATEGY`, `DESIGN_SYSTEM` and this file are current.

## Ideas already researched, not started

From a comparison with other DSA courses: generated "trace this" questions, a configurable exam, a ladder of exercises per lesson, stepping through the learner's own code, best/worst input buttons on demos, a "try first" problem before each lesson, a spaced review queue, a prerequisite roadmap, and a recursion lesson. Avoid streaks, leagues, sale banners and video-first lessons.

## Working on it

- Node 22, pnpm 11. `pnpm install`, then `pnpm dev`. Copy the env vars listed in the README into `.env.local`; without the Clerk keys every page answers 500.
- This is Next.js 16, which differs from older versions: read `node_modules/next/dist/docs/` before changing framework code (see `AGENTS.md`).
- A new lesson needs: Markdown in `src/content/<section>/` and `src/content/bn/<section>/`, an entry in both curriculum files, a demo or widget if it has one, two exercises, practice problems, and tests. The content guide walks through it.
