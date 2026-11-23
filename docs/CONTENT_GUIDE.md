# Content Guide

Lessons live as Markdown files. The server reads those files and renders them to HTML; the interactive parts are mounted in the browser. Language-specific examples live beside the lessons as JavaScript data.

## Folder Rules

Data structure lessons:

```text
src/content/data-structures/
```

Algorithm lessons:

```text
src/content/algorithms/
```

The lesson registry lives here:

```text
src/content/curriculum.js
```

Language examples live here:

```text
src/content/languageExamples.js
```

## Add A Data Structure Lesson

Create a file:

```text
src/content/data-structures/hash-tables.md
```

Write the lesson:

```markdown
# Hash Tables

Hash tables store values by key.

## The Core Idea

Use a hash function to turn a key into an array index.

## What To Remember

- Lookup is usually fast.
- Collisions must be handled.
- Hash tables trade memory for speed.

## Sources Checked

- [Open Data Structures](https://opendatastructures.org/)
```

Register it in `src/content/curriculum.js`:

```javascript
import hashTables from './data-structures/hash-tables.md?raw';

export const curriculum = [
  {
    id: 'data-structures',
    title: 'Data Structures',
    description: 'Ways to organize data so operations become easier to reason about.',
    lessons: [
      {
        id: 'hash-tables',
        title: 'Hash Tables',
        summary: 'Keys, hashing, collisions, and lookup tradeoffs.',
        markdown: hashTables,
      },
    ],
  },
];
```

If the lesson has language examples, import and attach them:

```javascript
import { hashTableLanguageExamples } from './languageExamples.js';

{
  id: 'hash-tables',
  title: 'Hash Tables',
  summary: 'Keys, hashing, collisions, and language runtime differences.',
  markdown: hashTables,
  languageExamples: hashTableLanguageExamples,
}
```

## Add An Algorithm Lesson

Create a file:

```text
src/content/algorithms/binary-search.md
```

Register it:

```javascript
import binarySearch from './algorithms/binary-search.md?raw';
```

Then add a lesson object under the `algorithms` section.

## Lesson Template

Use this shape for most lessons:

````markdown
# Topic Name

One language-neutral explanation of what this is.

## The Core Idea

Explain the concept with one small example.

## How The Computer Sees It

Explain memory, CPU, runtime, compiler, interpreter, bytecode, or garbage collection connections when useful.

## Why It Works

Explain the rule, pattern, or tradeoff.

## Language Examples

Explain that users can compare syntax and runtime behavior in the language tabs below the lesson.

## What To Remember

- One important point.
- Another important point.

## Practice Prompt

Ask one small question the learner can answer.

## Sources Checked

- [Source name](https://example.com)
````

## Research Rules

Use trusted sources to check facts. Then write our own explanation.

Good sources:

- OpenDSA
- Open Data Structures
- CP-Algorithms
- Official language documentation
- MDN for JavaScript behavior
- University course notes when relevant
- Curated repositories and roadmaps listed in [Sources and Learnings](./SOURCES_AND_LEARNINGS.md)

Do not copy another site. Read, understand, then explain in our voice.

## Language-Neutral Writing Rules

Use language-neutral terms before syntax:

- Say "array-like structure" before saying "JavaScript Array" or "Python list".
- Say "growable sequence" before saying "vector", "slice", or "list".
- Say "runtime checks the index" before naming Java, C#, or JavaScript.
- Say "compiler emits machine code" before naming C, C++, Go, Rust, or Swift.

This helps learners understand the concept before they compare languages.

## Markdown Support

Standard syntax: `#`, `##` and `###` headings, paragraphs, `- ` and `1. ` lists, tables, fenced code, inline code, bold and `http`/`https` links.

Lesson blocks (see `src/utils/markdown.js`):

- **Callouts:** a blockquote that starts with a bold label. The label picks the colour: `Analogy`, `Key idea`, `Watch out`, `When to use it` and `Interview tip`.

  ```markdown
  > **Analogy:** A coat check. You hand over your coat and get ticket number 4.
  ```

- **Hand-traced arrays:** a ```` ```cells ```` block draws boxes with indexes. Several in a row make a step-by-step worked example.

  ```text
  values: 3 9 14 21 30
  pointers: lo=0 mid=2 hi=4
  highlight: 2
  done: 0 1
  dim: 3 4
  note: Check the middle first.
  ```

  `highlight` is gold (looking at it), `done` is teal (moved or finished), `dim` is grey (ruled out). Every line except `values` is optional.

- **Quizzes:** a ```` ```quiz ```` block. `*` marks the right option. The explanation shows after a right answer, or after two wrong ones.

  ```text
  Q: In [10, 20, 30, 40], what is at index 2?
  - 20
  * 30
  Why: Indexes start at 0.
  ```

- **Demo placement:** an empty ```` ```demo ```` block puts the lesson's interactive demo at that spot. Without one, the demo follows the text.

## Lesson Shape

Juniors and students arrive with no background, so every lesson follows the same order:

1. One-sentence definition, then an `Analogy` callout from everyday life.
2. The core idea with the smallest possible example, as `cells` or a `text` drawing.
3. A worked example traced step by step, one `cells` block per step.
4. A quiz right after the key idea, then the demo.
5. Brute force against the better approach, with real numbers, where it fits.
6. `When to use it` signals, a cost table, `Watch out` mistakes and an `Interview tip`.
7. What To Remember, a Practice Prompt and Sources Checked.

In `curriculum.js`, give each lesson a `level`, `minutes` and two or three `goals` ("You will be able to…"). They fill the lesson header.

## Add An Interactive Demo

Demos live in `src/demos/`:

- `algorithms.js` holds the algorithm itself as a pure function with no DOM access. Step-by-step algorithms return an array of frames: a snapshot of state plus a `caption` that explains the step. Add a test in `tests/algorithms.test.js`.
- `player.js` gives any frame-based demo Back, Play, Step and speed controls. Call `createPlayer(root, drawFrame)` and then `player.load(frames)`.
- `index.js` holds one `mount(element)` function per demo and the `demos` registry.

To attach a demo to a lesson, add its id to the lesson in `curriculum.js`:

```javascript
{
  id: 'hash-tables',
  title: 'Hash Tables',
  markdown: hashTables,
  demo: 'hash-table',
}
```

Demo rules:

- Build the controls once and redraw only the picture, so keyboard focus stays on the button the learner pressed.
- Put the explanation in an `aria-live="polite"` caption. Say what happened and what it cost, for example "3 values shifted right: O(n)".
- Escape anything the learner types with `escapeHtml` before it goes into HTML.
- Cap sizes (values, nodes, keys) so the picture fits on a phone.

## After Changing Lessons Or Demo Algorithms

The Claude Code plugin ships its own copy of the lessons and a bundled MCP server. Rebuild it and commit the result, or CI fails:

```bash
pnpm build:plugin
```

## Teach Like An Explainer: Widgets And Deep Dives

Lessons follow a "play first, then name it" order, inspired by Josh Comeau's interactive explainers:

1. **A hook you can play** at the top, before any theory (the Binary Search lesson opens with a card-guessing game).
2. **One small widget per idea**, placed right where that idea is explained, not one big demo at the end.
3. **Break it on purpose**: a switch that turns on the classic bug, so learners watch it fail.
4. **Optional depth** in a collapsible deep dive.
5. **The sandbox last**: the lesson's full demo (```demo).

Place a widget with a fenced block: the first line is its name, then optional `key: value` settings.

````markdown
```widget
guess-game
cards: 16
```
````

Widgets live in `src/widgets/`. The shared ones are in `index.js`; each lesson's own widget is in `<lesson-id>.js` with its styles in `<lesson-id>.css`, exporting `{ 'widget-name': mount }`. Register a new file in `index.js` and import its CSS in `app/layout.js`.

A deep dive folds away until opened:

````markdown
```deep-dive
title: Deep dive: why some code writes `lo + (hi - lo) // 2`
Any Markdown here.
```
````

Back-to-back ```cells figures of the same length become one worked example with Back, a slider and Next, so write a worked example as a sequence of figures.

## Bangla lessons

A Bangla lesson lives at `src/content/bn/<section>/<lesson>.md`. Until that file exists, `/bn/...` shows the English lesson under a notice. Titles, summaries and goals for the sidebar and home page are in `src/content/bn/curriculum.js`.

- Write it in natural Bangla, not word for word. Keep terms students search for (array, stack, Big O, `O(n)`) as they are used in Bangla CS classes.
- Give the standard sections their ids, so the jump list and "On this page" find them: `## খরচের হিসাব {#cost-cheat-sheet}`, `## মনে রাখো {#what-to-remember}`, `## অনুশীলনী {#practice-prompt}`, `## যেসব উৎস দেখা হয়েছে {#sources}`.
- Callout labels in Bangla share the English styles: `উপমা` (Analogy), `মূল ধারণা` (Key idea), `সাবধান` (Watch out), `কখন ব্যবহার করবে` (When to use it), `ইন্টারভিউ টিপ` (Interview tip).
- Quiz and figure syntax stays in English (`Q:`, `Why not:`, `Why:`, `values:`, `note:`); only the text after it is Bangla.
- Widgets and demos take the page language: add a `bn` entry to their word list when you translate one.

## Outside resources

The "Go deeper" panel reads the `resources` table. Add a resource to `db/resources.js` (our own one-line notes in both languages, never copied text), then run `pnpm db:seed`. `tests/i18n.test.js` checks every entry and that each lesson has at least one.

## Coding exercises

Each lesson has two exercises in `src/content/exercises/<lesson-id>.js`, registered in `src/content/exercises/index.js` and shown in the lesson's study panel. `tests/study.test.js` checks that every solution passes its tests and every starter does not.

File: `src/content/exercises/<lesson-id>.js` (new). JavaScript only. The site
runs the learner's code in a Web Worker and compares results with deep
equality, so everything must be plain JSON data.

```js
export default [
  {
    id: 'reverse-in-place',            // kebab-case, unique in the file
    title: { en: 'Reverse an array in place', bn: '...' },
    // 2-5 short sentences. Plain text, no markdown. Say exactly what to return.
    prompt: { en: '...', bn: '...' },
    fn: 'reverseInPlace',              // the function the tests call
    // What the learner starts with: signature + a one-line comment. Must NOT pass.
    starter: 'function reverseInPlace(values) {\n  // swap from both ends\n}\n',
    // A correct, readable reference answer using the lesson's idea (not a library one-liner).
    solution: 'function reverseInPlace(values) {\n  ...\n}\n',
    // 4-7 cases incl. edge cases (empty, one item, duplicates). args is the argument LIST.
    tests: [
      { args: [[1, 2, 3]], expect: [3, 2, 1] },
      { args: [[]], expect: [] },
    ],
    hint: { en: 'One sentence that unblocks without giving the code.', bn: '...' },
  },
];
```

Rules:
- Exactly 2 exercises per lesson: the first applies the lesson's core idea
  directly (a beginner who just read the lesson can do it in ~10 lines); the
  second is one notch harder and is a classic interview-style use of the idea.
- The function must be pure with respect to the tests: return the answer
  (returning the same array you mutated is fine). No console, no DOM, no
  randomness, no time. Inputs small (arrays under 30 items) so a slow brute
  force still finishes.
- Where the natural input is a linked list or tree, pass it as plain data the
  prompt describes (e.g. an array of values, or nested `{ value, next }` /
  `{ value, left, right }` objects with `null`), and say so in the prompt.
- If several answers are valid (e.g. "any pair"), redesign the task so there
  is one right answer (e.g. "return the indexes, smallest first").
- Bangla: natural teacher's Bangla, technical terms as the Bangla lessons in
  `src/content/bn/` write them. Code, identifiers and literals stay as they are.
- Before finishing, run every `solution` against its `tests` with node (eval
  the code, call fn with structuredClone(args), deep-compare) and confirm ALL
  pass, and confirm every `starter` does NOT pass. Report the result.

## Practice problems

`src/content/practice.js` lists problem-solving sites and, per lesson id, 6-8 problems on them (title, site, url, level, and a one-line reason in both languages). Only free problems, each link checked against the site.
