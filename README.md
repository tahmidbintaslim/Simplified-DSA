<div align="center">

# Simplified DSA

Beginner lessons on data structures and algorithms, in English and Bangla, with every step drawn and a demo you drive yourself.

[![CI](https://github.com/tahmidbintaslim/Simplified-DSA/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/tahmidbintaslim/Simplified-DSA/actions/workflows/ci.yml)
[![License: proprietary](https://img.shields.io/badge/license-proprietary-lightgrey)](./LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/tahmidbintaslim/Simplified-DSA/main)](https://github.com/tahmidbintaslim/Simplified-DSA/commits/main)
[![Live site](https://img.shields.io/website?url=https%3A%2F%2Fdsa.tahmid.space&label=live%20site)](https://dsa.tahmid.space)

**[Live site](https://dsa.tahmid.space)** · [Quick start](#quick-start)

</div>

Simplified DSA is a website that teaches data structures, algorithms and interview patterns to complete beginners, at [dsa.tahmid.space/en](https://dsa.tahmid.space/en) and [dsa.tahmid.space/bn](https://dsa.tahmid.space/bn). It is free to use with an account; the source is closed.

![The home page: the headline "See every step", a start button, and seven numbered blocks to drag into order](docs/images/home.png)

| A lesson with the study panel | A simulator in Bangla on a phone |
| --- | --- |
| ![The Heaps lesson: the lesson list on the left, a heap drawn as a tree and as an array in the middle, and the study panel's Code tab with a JavaScript exercise on the right](docs/images/lesson.png) | ![The heap simulator in Bangla at phone width, with push and pop controls above the heap drawn as a tree and as an array](docs/images/phone-bangla.png) |

## Contents

- [What's in it](#whats-in-it)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Project structure](#project-structure)
- [Adding content](#adding-content)
- [Testing](#testing)
- [Deployment](#deployment)
- [MCP endpoint and Claude plugin](#mcp-endpoint-and-claude-plugin)
- [Status and known limitations](#status-and-known-limitations)
- [Contributing and security](#contributing-and-security)
- [License](#license)

## What's in it

**16 lessons in 3 sections** (`src/content/curriculum.js`):

- **Data Structures (7):** Arrays and Strings, Linked Lists, Stacks and Queues, Hash Tables, Binary Search Trees, Heaps and Priority Queues, Tries.
- **Algorithms (5):** Big O, Binary Search, Sorting, Graph Traversal, Dynamic Programming.
- **Interview Patterns (4):** Two Pointers, Sliding Window, Fast and Slow Pointers, Prefix Sums.

**Every lesson has:**

- Text written in Markdown, rendered on the server.
- Stepped figures: drawn arrays with pointer labels that you scrub through one step at a time.
- Three or four quizzes with instant feedback.
- One or more teaching widgets (`src/widgets/`).
- A step-through demo (`src/demos/`) with Back, Play and Step, a caption for every step, pseudocode with the running line highlighted, and your own input.
- Two JavaScript coding exercises. Your code runs in a Web Worker against tests, with a two second time limit.
- Six to eight practice problems on outside sites.
- A study panel on the right with four tabs: Contents, Code, Quiz and Practice.
- A "mark complete" button. Progress is saved to your account.

The Arrays and Strings lesson also compares one array example across 10 programming languages.

**Hubs:**

- `/[lang]/simulators`: every demo full size, each with three or four missions. Mission progress is saved to your account.
- `/[lang]/quizzes`: each lesson's quizzes one question at a time with a score, and a link to each section's exam.
- `/[lang]/exams/[section]`: a timed exam for each section, built from that section's quiz questions. No feedback until the end, then a score and a review.
- `/[lang]/practice`: 20 practice sites and the outside problems for each lesson.

**Also:**

- **Two languages:** English at `/en` and Bangla at `/bn`. `/` redirects to one of them from a cookie, then the browser language. All 16 lessons have a Bangla version; a lesson without one would fall back to English.
- **Accounts:** the home page and the hub pages are public. Lessons, simulators, quizzes and exams need a free account (Clerk).
- **Search:** Ctrl+K or Cmd+K finds lessons, simulators and quizzes in either language.
- **Resource library:** a curated list of outside articles, videos and courses per lesson, stored in Postgres.
- **Light and dark themes**, a `sitemap.xml` (`app/sitemap.js`), `robots.txt` and a [privacy page](https://dsa.tahmid.space/privacy.html).
- **AI tutor:** an MCP endpoint at `/mcp` and a Claude plugin. See [below](#mcp-endpoint-and-claude-plugin).

## Quick start

You need Node.js 22 (the version CI uses) and pnpm 11. `package.json` pins `pnpm@11.1.3`; `corepack enable` installs that version for you.

```bash
pnpm install --frozen-lockfile
pnpm dev        # http://localhost:3000, redirects to /en or /bn
pnpm test       # unit tests
pnpm build      # production build
pnpm test:e2e   # builds, then runs the browser tests
```

Create `.env.local` with the Clerk keys first (see the next section). Never commit it. A lesson lives at `/<lang>/<section>/<lesson>`, for example `http://localhost:3000/en/algorithms/big-o`.

## Environment variables

Names only. Put real values in `.env.local` locally and in the Vercel project settings for deployments.

| Variable | Needed | What it is for |
| --- | --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Yes | Clerk sign-in, browser side. Also read by the browser tests. |
| `CLERK_SECRET_KEY` | Yes | Clerk sign-in, server side. Read by the Clerk SDK. |
| `DATABASE_URL` | No | Neon Postgres connection string. Without it there is no resource library and progress stays in the browser. Required by `pnpm db:migrate` and `pnpm db:seed`. |
| `NEXT_PUBLIC_POSTHOG_KEY` | No | PostHog project key. Without it no analytics code runs. |
| `NEXT_PUBLIC_POSTHOG_HOST` | No | PostHog host. Defaults to the EU cloud. |
| `E2E_CLERK_USER_EMAIL` | Tests only | Email of the Clerk test user the browser tests sign in as. Has a default. |
| `BROWSER` | Tests only | Browser engine for the browser tests: `chromium` (default), `firefox` or `webkit`. |
| `CHROMIUM_PATH` | Tests only | Path to a preinstalled Chromium for the browser tests. |
| `WIDGET_SHOTS` | Tests only | Folder to save widget screenshots into during the browser tests. |

## Project structure

```text
app/
  layout.js                     Shell: Clerk provider, header, footer, consent banner
  [lang]/page.js                Home page (public)
  [lang]/[section]/[lesson]/    A lesson (account needed)
  [lang]/simulators/            Simulator hub (public) and [demo] pages (account needed)
  [lang]/quizzes/               Quiz hub (public) and [section]/[lesson] quizzes (account needed)
  [lang]/exams/[section]/       Section exam (account needed)
  [lang]/practice/              Practice sites and problems (public)
  sign-in/, sign-up/            Clerk pages
  mcp/route.js                  Public MCP endpoint
  actions.js                    Server actions: progress, quiz attempts, mission progress
  sitemap.js                    sitemap.xml
proxy.js                        Clerk middleware and language redirects
components/                     React components: LessonView, StudyPanel, CodeLab, QuizRunner,
                                ExamRunner, SimulatorView, HeroPlayground, SearchDialog, Whimsy, AuthSlot ...
lib/                            i18n, lessons, course, db, runner (Web Worker), search, simulators
src/
  content/                      curriculum.js, Markdown lessons, bn/ (Bangla), exercises/, practice.js
  demos/                        Step generators, the player, missions, one mount per demo
  widgets/                      Teaching widgets placed inside lessons
  core/                         Browser progress storage and stepped figures
  utils/                        Markdown renderer and icons
  style.css                     Design tokens and styles
db/                             schema.sql and resources.js (the resource library seed)
scripts/                        db.js (migrate, seed) and build-plugin.js
mcp/server.js                   MCP server: lessons and algorithm traces
plugin/                         Claude plugin: bundled server, dsa-tutor skill, three commands
tests/                          Unit tests
e2e/site.test.js                Browser tests
docs/                           Guides for collaborators
public/                         Icon, share image, fonts, robots.txt, privacy.html
.github/workflows/              ci.yml and codeql.yml
vercel.json, next.config.mjs    Hosting and build settings
```

## Adding content

Follow [docs/CONTENT_GUIDE.md](./docs/CONTENT_GUIDE.md). It covers lesson Markdown, demos, widgets, Bangla lessons, outside resources, coding exercises and practice problems. In short: a lesson is a Markdown file in `src/content/<section>/`, registered in `src/content/curriculum.js`, with a Bangla copy in `src/content/bn/`, exercises in `src/content/exercises/` and problems in `src/content/practice.js`.

## Testing

```bash
pnpm test       # unit tests, Node's built-in test runner
pnpm test:e2e   # next build, then e2e/site.test.js with Playwright
```

- **Unit tests** (`tests/`) cover the Markdown renderer, progress storage, the demo algorithms, the Bangla dictionary and lessons, the resource library, missions, the coding exercises (every solution passes its tests, every starter fails) and the MCP server over stdio and HTTP.
- **Browser tests** (`e2e/site.test.js`) start the production build and sign in as a Clerk test user, so they need the two Clerk keys in the environment. They run in Chromium unless `BROWSER` says otherwise.
- **CI** (`.github/workflows/ci.yml`) runs on pushes and pull requests to `main`: unit tests, the build, and a check that the committed plugin bundle is current. A second job runs the browser tests in Chromium, Firefox and WebKit. That job needs two repository secrets in GitHub Actions: `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` (from the Clerk development instance). Without them the job stops at its first step with "Clerk secrets missing". Dependabot pull requests read Dependabot secrets, not Actions secrets, so add the same two there too.
- **CodeQL** (`.github/workflows/codeql.yml`) scans the JavaScript.

## Deployment

The site runs on Vercel in the Singapore region (`sin1`, set in `vercel.json`). The build command is `pnpm build`. The Vercel project needs the Clerk variables, plus `DATABASE_URL` and the PostHog variables if those features are wanted.

Database setup, run once and again after schema or resource changes:

```bash
pnpm db:migrate   # create tables from db/schema.sql (safe to re-run)
pnpm db:seed      # upsert the resource library from db/resources.js
```

Both read `DATABASE_URL` from `.env.local` or the environment. The database holds the resource library, completed lessons, quiz attempts and mission progress, keyed by Clerk user id.

## MCP endpoint and Claude plugin

`mcp/server.js` is a [Model Context Protocol](https://modelcontextprotocol.io/) server. It exposes every lesson as a `dsa://<section>/<lesson>` resource and 11 read-only tools:

- `list_lessons`, `get_lesson`
- `trace_sort`, `trace_binary_search`, `trace_graph_search`, `trace_hash`, `trace_bst`, `trace_two_pointers`, `trace_sliding_window`, `trace_fast_slow`, `trace_prefix_sums`

The traces come from `src/demos/algorithms.js`, the same code the demos run.

- **Hosted endpoint:** `https://dsa.tahmid.space/mcp` (`app/mcp/route.js`). Public, stateless, POST only, Streamable HTTP. Add it to Claude as a custom connector with that URL.
- **Local:** `pnpm mcp` starts the server over stdio. `.mcp.json` registers it for Claude Code in this repository.
- **Plugin:** `plugin/` holds a bundled copy of the server, the `dsa-tutor` skill and three commands: `/simplified-dsa:trace`, `/simplified-dsa:quiz` and `/simplified-dsa:explain-cost`. `.claude-plugin/marketplace.json` lists it. In Claude Code:

  ```text
  /plugin marketplace add tahmidbintaslim/Simplified-DSA
  /plugin install simplified-dsa@simplified-dsa
  ```

  After changing `mcp/server.js` or lesson Markdown, run `pnpm build:plugin` and commit `plugin/server`. CI fails if it is out of date.

## Status and known limitations

The 16 lessons, simulators with missions, quizzes, section exams, the practice hub, search, both languages and saved progress are built and live. Known limitations:

- Coding exercises are JavaScript only. The editor is a plain text area with no syntax colouring or line numbers.
- Exam scores are not saved to the account. Your exercise code and which exercises you solved are kept only in your browser.
- The Bangla text has not been reviewed by a native speaker yet.
- Clerk is still on development keys.
- Locally the browser tests run only in Chromium by default. Firefox and WebKit run in CI.
- The language comparison tabs exist only on the Arrays and Strings lesson.
- The MCP `trace_*` tools do not cover heaps, tries or dynamic programming.
- The Markdown renderer handles only the syntax the lessons use, listed in the [content guide](./docs/CONTENT_GUIDE.md#markdown-support).

## Contributing and security

Simplified DSA is closed source. Issues and pull requests are by invitation. Working notes for collaborators are in [docs/](./docs/): start with the [handover](./docs/HANDOVER.md) and the [design system](./docs/DESIGN_SYSTEM.md).

Please report security problems privately, not in a public issue. See [SECURITY.md](./SECURITY.md).

## License

Proprietary. All rights reserved. See [LICENSE](./LICENSE). Using the hosted site and the public MCP endpoint is free.
