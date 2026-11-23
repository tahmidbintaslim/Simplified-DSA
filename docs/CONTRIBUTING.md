# Contributor Guide

This project is closed source; contributions are by invitation. Write code that a new HTML, CSS, and JavaScript learner can read. The app is Next.js and React (see the README).

## Working Rules

1. Make one small change at a time.
2. Run `pnpm test` and `pnpm build` before saying the change works.
3. Keep file names clear.
4. Prefer simple code over clever code.
5. Add a short comment when a beginner would not understand why something exists.
6. Do not add a framework unless the team decides together.

## Common Commands

```bash
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm build
pnpm test:e2e        # browser tests, needs the Clerk keys
pnpm build:plugin    # after changing mcp/server.js or lesson Markdown
pnpm dlx vercel deploy -y --target preview
```

## How To Commit

Check changed files:

```bash
git status -sb
git diff
```

Stage only the files that belong to the change:

```bash
git add README.md docs src
```

Commit with a short message:

```bash
git commit -m "Build first DSA learning shell"
```

Push when the team is ready:

```bash
git push
```

## Commit Message Style

Use simple messages:

```text
Add arrays lesson
Fix mobile lesson layout
Document Markdown lesson workflow
```

Avoid vague messages:

```text
updates
fix stuff
changes
```

## How To Add A New Lesson

The full steps are in the [Content Guide](./CONTENT_GUIDE.md). In short:

1. Create a Markdown file in the right folder, and its Bangla copy under `src/content/bn/`.
2. Add the lesson to `src/content/curriculum.js` and its Bangla title, summary and goals to `src/content/bn/curriculum.js`.
3. Add two coding exercises in `src/content/exercises/` and practice problems in `src/content/practice.js`. The unit tests check both.
4. Run `pnpm dev` (needs `.env.local` with the Clerk keys, see the README) and open the lesson in the browser. Its URL is `/en/<section-id>/<lesson-id>`, and `/bn/...` for Bangla.
5. Run `pnpm test`, `pnpm build` and `pnpm build:plugin` (the plugin bundles the lesson Markdown; CI fails if it is out of date).
6. Commit the lesson, registry update and plugin bundle together.

Example folders:

```text
src/content/data-structures/hash-tables.md
src/content/algorithms/binary-search.md
```

## Lesson Quality Bar

Every core lesson should teach more than syntax:

- Core CS idea
- Memory or hardware connection
- Runtime, compiler, interpreter, or VM connection when relevant
- Language differences
- Complexity and tradeoffs
- Sources checked

## Deployment Workflow

Use preview deploys for normal work:

```bash
pnpm dlx vercel deploy -y --target preview
```

After deploy, inspect the URL:

```bash
pnpm dlx vercel inspect <deployment-url>
```

Only use production deploy when the team agrees:

```bash
pnpm dlx vercel deploy --prod
```

## Contact

Open an issue with the [issue forms](https://github.com/tahmidbintaslim/Simplified-DSA/issues/new/choose) for bugs and ideas. For anything else, email tahmidbintaslimrafi@gmail.com. Report security problems privately as described in [SECURITY.md](../SECURITY.md).
