'use client';
import { useEffect, useState } from 'react';
import { runTests } from '../lib/runner.js';
import { track } from './Analytics.js';
import { burst } from './Whimsy.js';

const KEY = (lessonKey, id) => `simplified-dsa:code:${lessonKey}:${id}`;
const load = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage blocked: the editor still works, it just forgets
  }
};

/**
 * Write the function, run its tests. The learner's code is kept in this
 * browser, per exercise. A plain textarea is the editor.
 * shortcut: no syntax colouring or line numbers; swap in CodeMirror when
 * exercises grow past ~20 lines.
 */
export default function CodeLab({ lang, lessonKey, exercises, words }) {
  const [index, setIndex] = useState(0);
  const exercise = exercises[index];
  const [code, setCode] = useState(exercise.starter);
  const [outcome, setOutcome] = useState(null);
  const [running, setRunning] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [solved, setSolved] = useState({});

  useEffect(() => {
    setCode(load(KEY(lessonKey, exercise.id)) ?? exercise.starter);
    setOutcome(null);
    setShowHint(false);
    setShowSolution(false);
  }, [lessonKey, exercise]);
  useEffect(() => {
    setSolved(Object.fromEntries(exercises.map((e) => [e.id, load(`${KEY(lessonKey, e.id)}:done`) === '1'])));
  }, [lessonKey, exercises]);

  const edit = (value) => {
    setCode(value);
    try {
      localStorage.setItem(KEY(lessonKey, exercise.id), value);
    } catch {
      // not remembered
    }
  };

  const run = async (event) => {
    const button = event.currentTarget;
    setRunning(true);
    const result = await runTests(code, exercise.fn, exercise.tests);
    setRunning(false);
    setOutcome(result);
    const passed = result.results?.filter((r) => r.ok).length ?? 0;
    const all = passed === exercise.tests.length;
    track('exercise_run', { lesson: lessonKey, exercise: exercise.id, passed, total: exercise.tests.length });
    if (all) {
      burst(button, 18);
      setSolved((s) => ({ ...s, [exercise.id]: true }));
      try {
        localStorage.setItem(`${KEY(lessonKey, exercise.id)}:done`, '1');
      } catch {
        // not remembered
      }
    }
  };

  // Tab indents instead of leaving the editor; Escape then Tab leaves it (keyboard users are not trapped).
  const [escaped, setEscaped] = useState(false);
  const onKeyDown = (event) => {
    if (event.key === 'Escape') return setEscaped(true);
    if (event.key === 'Tab' && !escaped && !event.shiftKey) {
      event.preventDefault();
      const el = event.currentTarget;
      const { selectionStart: a, selectionEnd: b } = el;
      edit(`${code.slice(0, a)}  ${code.slice(b)}`);
      requestAnimationFrame(() => el.setSelectionRange(a + 2, a + 2));
    }
    setEscaped(false);
  };

  const passed = outcome?.results?.filter((r) => r.ok).length ?? 0;
  const text = (pair) => pair[lang] ?? pair.en;
  return (
    <div className="codelab">
      {exercises.length > 1 ? (
        <div className="codelab-picker" role="group" aria-label={words.exercise}>
          {exercises.map((e, i) => (
            <button key={e.id} type="button" className="demo-button" aria-pressed={i === index} onClick={() => setIndex(i)}>
              {solved[e.id] ? '✓ ' : ''}{words.exercise} {i + 1}
            </button>
          ))}
        </div>
      ) : null}
      <h3 className="codelab-title">{text(exercise.title)}</h3>
      <p className="codelab-prompt">{text(exercise.prompt)}</p>
      <label className="codelab-label" htmlFor="codelab-editor">{words.js} <span>{words.tabHint}</span></label>
      <textarea
        id="codelab-editor"
        className="codelab-editor"
        value={code}
        onChange={(e) => edit(e.target.value)}
        onKeyDown={onKeyDown}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        rows={Math.min(Math.max(code.split('\n').length + 1, 8), 22)}
        lang="en"
      />
      <div className="codelab-actions">
        <button type="button" className="demo-button is-primary" onClick={run} disabled={running}>{words.run}</button>
        <button type="button" className="demo-button" onClick={() => edit(exercise.starter)}>{words.reset}</button>
        <button type="button" className="demo-button" aria-expanded={showHint} onClick={() => setShowHint((v) => !v)}>{words.hint}</button>
        {/* A solution appears only after an attempt: trying first is the point. */}
        {outcome ? <button type="button" className="demo-button" aria-expanded={showSolution} onClick={() => setShowSolution((v) => !v)}>{showSolution ? words.hideSolution : words.solution}</button> : null}
      </div>
      {showHint ? <p className="codelab-hint">{text(exercise.hint)}</p> : null}
      <div className="codelab-output" aria-live="polite">
        {outcome?.timeout ? <p className="codelab-bad">{words.timeout}</p> : null}
        {outcome?.missing ? <p className="codelab-bad">{words.missing(exercise.fn)}</p> : null}
        {outcome?.error ? <p className="codelab-bad">{words.error} <code>{outcome.error}</code></p> : null}
        {outcome?.results ? (
          <>
            <p className={passed === exercise.tests.length ? 'codelab-good' : 'codelab-bad'}>
              {passed === exercise.tests.length ? words.allPassed : words.passed(passed, exercise.tests.length)}
            </p>
            <ol className="codelab-tests">
              {outcome.results.map((r, i) => (
                <li key={i} className={r.ok ? 'is-ok' : 'is-bad'}>
                  <strong>{r.ok ? '✓' : '✗'} {words.test(i + 1)}</strong>
                  {r.ok ? null : (
                    <dl>
                      <dt>{words.input}</dt><dd><code>{exercise.tests[i].args.map((a) => JSON.stringify(a)).join(', ')}</code></dd>
                      <dt>{words.expected}</dt><dd><code>{JSON.stringify(exercise.tests[i].expect)}</code></dd>
                      <dt>{words.got}</dt><dd><code>{r.error ?? r.got}</code></dd>
                    </dl>
                  )}
                </li>
              ))}
            </ol>
          </>
        ) : null}
      </div>
      {showSolution ? <pre className="codelab-solution"><code>{exercise.solution}</code></pre> : null}
    </div>
  );
}
