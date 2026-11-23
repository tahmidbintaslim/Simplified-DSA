# Simplified DSA - Platform Plan
> **Updated November 2026:** the site moved from the original Vite plan to Next.js + React with Clerk sign-in, a Neon database and English/Bangla pages. This file now describes the current state. See the README for setup and architecture.

## Vision

Simplified DSA is a slow, beginner-friendly core computer science learning platform. The product starts with Data Structures and Algorithms, then connects each idea to programming languages, memory, CPU behavior, operating systems, compilers, interpreters, bytecode, and machine code.

The goal is not to become a heavy course platform early. The goal is to make each data structure and algorithm feel understandable before adding more technology.

The codebase is also a teaching tool. Collaborators should be able to learn HTML, CSS, JavaScript, OOP, clean code, Git, Vercel deployment, and core CS by reading and extending the project.

## Current Stack

- **Framework:** Next.js 16 (App Router) with React 19
- **Sign-in:** Clerk
- **Database:** Neon Postgres (resource library, progress, quiz attempts, mission progress)
- **Content:** Markdown files in `src/content`, rendered on the server
- **Deployment:** Vercel, Singapore region (production at dsa.tahmid.space)
- **Package Manager:** pnpm

## Current Product Shape

16 lessons in three sections, in English and Bangla:

1. **Data Structures:** Arrays and Strings, Linked Lists, Stacks and Queues, Hash Tables, Binary Search Trees, Heaps and Priority Queues, Tries
2. **Algorithms:** Big O, Binary Search, Sorting, Graph Traversal, Dynamic Programming
3. **Interview Patterns:** Two Pointers, Sliding Window, Fast and Slow Pointers, Prefix Sums

Around the lessons: simulators with missions, lesson quizzes, a timed exam per section, a practice page and search.

Each topic should be written in our own voice after researching trusted references. Source links can live inside the Markdown so we remember where facts came from without copying another explanation.

## Language Strategy

The platform is not a JavaScript, Python, or C++ course. It teaches the core idea first, then shows how popular languages express the idea.

Initial language set:

1. JavaScript
2. Python
3. C
4. C++
5. Java
6. Go
7. Rust
8. C#
9. Kotlin
10. Swift

Each data structure lesson should answer:

- What is the core CS concept?
- How does the computer represent it in memory?
- How do different languages expose it through syntax and standard libraries?
- Which languages use fixed arrays, dynamic arrays, slices, vectors, lists, or managed objects?
- What does the compiler, interpreter, VM, runtime, or garbage collector do?
- What does the CPU or RAM care about?

Today only the Arrays and Strings lesson has language comparison tabs, and they are read-only. Coding exercises run JavaScript only.

## Engineering Principles

### Keep It Simple

The project started on Vite with plain HTML, CSS and JavaScript. It moved to Next.js when it needed accounts, two languages and saved progress. Do not add another framework or large dependency without a need of that size.

### Clean Code

- Keep files small and focused.
- Prefer clear names over comments.
- Use modern ES modules and classes where state or behavior needs a home.
- Keep DOM rendering separate from domain logic when the logic grows.
- Avoid clever abstractions with only one use.
- Write less code when less code stays readable.
- Add beginner-friendly documentation when introducing a project pattern.
- Add comments when they teach why the code is shaped a certain way.

### JavaScript Style

- Use modern ES syntax.
- Pages and interface parts are React components. Demos, widgets and the Markdown renderer in `src/` are plain JavaScript modules.
- Keep data in plain objects and arrays when that is enough.
- Avoid global state.
- Use private helper methods when they reduce repetition inside a class.

### CSS Style

- Prefer readable custom CSS for the app shell and lesson UI.
- Tailwind is installed for its base reset (preflight), but it is not a reason to fill HTML with long class strings.
- Use stable spacing, readable type, and direct hierarchy.
- Avoid decorative UI that distracts from learning.

## Architecture

```text
app/          Routes: [lang] home, lessons, simulators, quizzes, exams, practice, sign-in, mcp
components/   React components (LessonView, StudyPanel, CodeLab, QuizRunner, ExamRunner ...)
lib/          i18n, lessons, course, db, runner, search, simulators
src/content/  curriculum.js, Markdown lessons, bn/, exercises/, practice.js
src/demos/    Step generators, the player, missions
src/widgets/  Teaching widgets
src/utils/    Markdown renderer and icons
db/           schema.sql and the resource library
mcp/, plugin/ MCP server and Claude plugin
```

The README has the full tree.

## Research Sources

Use outside references to check facts, then write original explanations:

- OpenDSA for DSA concepts and educational framing
- Open Data Structures for implementation-oriented explanations
- CP-Algorithms for algorithm references
- Official language documentation for language syntax and standard library behavior
- MDN for JavaScript behavior
- Curated DSA and system-design sources listed in `docs/SOURCES_AND_LEARNINGS.md`
- Other sources only when they add clarity and are linked in the lesson

## Learning Experience Strategy

The app should support multiple learning modes without treating "learning styles" as fixed boxes. Each topic should grow toward:

- Written explanations
- Visual diagrams or animations
- Interactive practice
- Logical reasoning prompts
- Self-study prompts
- Pair or group discussion prompts
- Future narration scripts
- Language comparison tabs
- Memory and runtime diagrams

This follows a multimodal and Universal Design for Learning direction: multiple ways to access and practice the same idea.

## Near-Term Roadmap

- [x] Build the learning shell with Data Structures and Algorithms sections.
- [x] Write the first lessons: Arrays and Strings, Big O.
- [x] Add contributor docs for CSS, JavaScript, OOP, content, Git, and deployment.
- [ ] Add a contributor guide for HTML.
- [x] Add language comparison tabs for the Arrays lesson.
- [x] Give every lesson its own URL.
- [x] Add an interactive demo to every lesson, plus teaching widgets.
- [x] Add quizzes, section exams and simulators with missions.
- [x] Add a browser code runner: JavaScript in a Web Worker against tests, with a plain text editor.
- [x] Move to Next.js with accounts (Clerk), saved progress (Neon) and Bangla.
- [x] Add search, a practice page and a resource library.
- [x] Deploy to Vercel.
- [ ] Save exam scores and solved exercises to the account.
- [ ] Have a native speaker review the Bangla text.
- [ ] Move Clerk from development keys to production keys.
- [ ] Replace the plain text editor with one that has syntax colouring.
- [ ] Support languages other than JavaScript in exercises.

## Future Evaluation

The move to Next.js happened for the reasons this section used to list: server rendering, auth and database-backed progress. Still open:

- **MDX:** if lessons need embedded components beyond the fenced blocks the Markdown renderer supports today.

Framework migration is a product decision, not a default engineering move.
