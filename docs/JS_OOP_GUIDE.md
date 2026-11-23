# JavaScript and OOP Guide

> **Historical note:** this guide walks through the original vanilla-JavaScript `App` class. That class and `src/core/App.js` no longer exist. The site is now a Next.js app built from React function components (`app/`, `components/`); the demos, widgets and Markdown renderer in `src/` are plain modules, mostly functions. Read the sections below as general JavaScript and clean-code advice, not as a description of the current code.

This project uses modern JavaScript with ES modules. The current code is mostly functions and React components; `MarkdownRenderer` in `src/utils/markdown.js` is the one class.

## What Is A Class?

A class is a blueprint for an object. It groups data and behavior that belong together.

```javascript
class Lesson {
  constructor(title) {
    this.title = title;
  }

  printTitle() {
    console.log(this.title);
  }
}

const lesson = new Lesson('Arrays');
lesson.printTitle();
```

In this example:

- `Lesson` is the class.
- `constructor` runs when a new lesson is created.
- `this.title` stores data on the object.
- `printTitle()` is behavior.

## How OOP Worked In The Original App

`App` was the main class. It owns the current UI state and decides what to render.

Current state:

```javascript
this.activeSectionId = 'data-structures';
this.activeLessonId = 'arrays-and-strings';
```

Rendering:

```javascript
this.render();
```

Events:

```javascript
this.bindEvents();
```

The class keeps related behavior in one place:

- Which section is active
- Which lesson is active
- What HTML should be shown
- What happens when a button is clicked

## Clean Code Rules

### Use Clear Names

Good:

```javascript
openLesson(sectionId, lessonId) {}
```

Bad:

```javascript
doThing(x) {}
```

### Keep Functions Small

A method should do one clear job.

Good:

```javascript
renderLessonHeader() {}
renderLessonMenu(section) {}
```

Bad:

```javascript
renderEverythingAndHandleClicksAndLoadData() {}
```

### Avoid Repetition

If the same logic appears in many places, move it into one helper.

Example:

```javascript
get activeSection() {
  return this.sections.find((section) => section.id === this.activeSectionId);
}
```

Now other methods can use `this.activeSection` instead of repeating the search.

### Comments Explain Why

Good comment:

```javascript
// Event delegation keeps one listener on the root instead of one listener per button.
```

Bad comment:

```javascript
// Set activeLessonId to lessonId.
this.activeLessonId = lessonId;
```

## Module Rules

Use `export` when another file needs something:

```javascript
export class App {}
```

Use `import` to bring it into another file:

```javascript
import { App } from './core/App.js';
```

Keep imports at the top of the file.

## When To Create A New Class

Create a class when one concept has both state and behavior.

Examples of concepts that fit a class:

- `ArrayVisualizer`
- `LessonProgress`
- `QuizSession`
- `CodeRunner`
- `LanguageExamplePanel`

Do not create a class for one tiny function. Use a function instead.

## The Original OOP Pattern

`App` rendered the page, listened for clicks, and chose the active lesson and language. Quizzes, progress, the code runner and the language tabs listed below now exist as React components and modules (`components/QuizRunner.js`, `src/core/progress.js`, `lib/runner.js`, `components/LanguageComparison.js`).

When this grows, split behavior into new classes:

- `App` coordinates screens.
- `MarkdownRenderer` renders lesson text.
- Future `LanguageExamplePanel` can own language tab rendering.
- Future `CodeRunner` can own editor input and execution status.

Do not split early. Split when one class becomes hard for beginners to read.
