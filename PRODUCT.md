# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: complete beginners.** Students and junior developers with no data-structures or algorithms background, usually learning alone, often on a phone. Their job: understand an idea well enough to explain it and predict what it does, not memorise it.
- **Also served: interview preppers.** Developers who already code and want patterns, costs and the "when to use it" signals quickly before interviews. They need shortcuts (the Interview Patterns section, cost tables, step demos they can drive themselves) without the beginner path getting in their way.
- Design for the beginner path first; give preppers fast ways around it, never a separate denser product.

## Product Purpose

A free, closed-source learning site that teaches data structures, algorithms and interview patterns so a beginner can see and predict every step, not just read about it. Success means a learner can trace an algorithm by hand, state what each step costs, and recognise when to reach for it.

## Positioning

**See every step.** Every idea is traced step by step: drawn arrays with pointer labels, a plain-words caption for every step, and pseudocode with the running line highlighted beside live variables, all driven by the same tested algorithm code. The same traces power the AI tutor (MCP connector, Claude plugin and `dsa-tutor` skill), so the site and the tutor never disagree.

## Operating Context

- Self-paced study: one lesson at a time (12 to 22 minutes), on a phone between classes or at a desk.
- Lesson flow: analogy → small example traced by hand → quick quiz → interactive demo → brute force vs better → when to use it → cost table → common mistakes. A study panel beside the lesson holds its contents, two JavaScript coding exercises, its quizzes and outside practice problems.
- Learners drive demos themselves (Step, Back, Play, arrow keys, their own input) and mark lessons complete; progress is saved to their account, with a copy in the browser.
- Some learners continue in Claude with the connector at `https://dsa.tahmid.space/mcp` or the Claude Code plugin.

## Capabilities and Constraints

- Stack: Next.js (App Router) + React, Markdown lessons rendered on the server by a small escaping renderer, Clerk sign-in, Neon Postgres, deployed on Vercel. English and Bangla at `/en` and `/bn`.
- Lessons: 16 across Data Structures (7), Algorithms (5) and Interview Patterns (4), each with stepped figures, quizzes, teaching widgets, a step-through demo, two JavaScript coding exercises run in a Web Worker, and 6 to 8 outside practice problems.
- Hubs: simulators with missions, lesson quizzes, a timed exam per section, and a practice page. Search with Ctrl/Cmd+K.
- Free, with a free account required for lessons, simulators, quizzes and exams; the home page and hub pages are public. Completed lessons, quiz answers and mission progress are saved to the account. Exam scores and solved exercises are not; analytics (PostHog) only after consent (see `public/privacy.html`).
- Terminology used consistently: lesson, demo, step, trace, pattern, cost (Big O).
- Open decisions: rename (waits for user research). Both themes and the home page with a course map are built.

## Brand Commitments

- Name: "Simplified DSA" (kept until user research; see `docs/STRATEGY.md`).
- Voice: plain words, short sentences, analogy first, every claim paired with its cost, warm and patient (`docs/CONTENT_GUIDE.md`).
- State colours already carry meaning in every lesson and demo: gold = looking at it, teal = moved / done / on the path, grey = ruled out. Future visual work should keep these meanings even if the hues change.
- Assets: tree icon with a highlighted search path (`public/icon.png`, plugin icon), share image (`public/og.png`).

## Evidence on Hand

- 16 lessons with traced examples, quizzes, demos, exercises and practice problems (`src/content/`), all with a Bangla version that a native speaker has not yet reviewed.
- Design critique: 25/40, priority issues and personas (`.impeccable/critique/`).
- Research on how VisuAlgo, Hello Interview, InterviewRank, AlgoMaster and Expora teach (summarised in PR #14).
- No testimonials, user numbers or learner research yet. Do not invent any.

## Product Principles

1. **Show the step, then name it.** A learner sees what happens before the term or the Big O arrives.
2. **Every number is real.** Captions, counts and traces come from running the actual algorithm, never from hand-typed claims.
3. **Beginner path first, shortcuts second.** Nothing a prepper needs should make the first lesson harder for a beginner.
4. **Predict, then reveal.** Quizzes and demos ask the learner to think before showing the answer.
5. **Free and respectful.** Free to use, closed source, analytics only with consent, never sell data.

## Accessibility & Inclusion

- WCAG 2.1 AA as the floor: contrast, keyboard use for every demo, screen-reader captions for every step, colour never the only signal.
- Respect `prefers-reduced-motion`.
- Phone-first layouts at 390px with 44px touch targets; learners on slow phones and connections.
