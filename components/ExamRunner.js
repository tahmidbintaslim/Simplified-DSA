'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { dict } from '../lib/i18n.js';
import { track } from './Analytics.js';
import { burst } from './Whimsy.js';

const PASS = 0.7;
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/**
 * A section exam: every quiz question from the section's lessons, against a
 * clock, with no feedback until the end. Then the score and, for each
 * question, the right answer and why. Nothing is stored: it is practice
 * for the learner, not a grade.
 */
export default function ExamRunner({ lang, contentLang, sectionId, questions, minutes, backHref }) {
  const t = dict(lang).exam;
  const [state, setState] = useState('ready'); // ready | running | done
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState([]); // index of the chosen option per question, or undefined
  const [left, setLeft] = useState(minutes * 60);
  const box = useRef(null);

  useEffect(() => {
    if (state !== 'running') return undefined;
    const timer = setInterval(() => setLeft((s) => (s <= 1 ? (setState('done'), 0) : s - 1)), 1000);
    return () => clearInterval(timer);
  }, [state]);

  const right = picks.filter((pick, i) => pick === questions[i].right).length;
  const score = right / questions.length;

  useEffect(() => {
    if (state !== 'done') return;
    track('exam_done', { section: sectionId, right, total: questions.length });
    if (score >= PASS) burst(box.current?.querySelector('.quiz-score-number'), 26);
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    setPicks([]);
    setStep(0);
    setLeft(minutes * 60);
    setState('running');
  };

  // The question HTML is the server's; here an option is only marked as chosen, never judged.
  const mark = (html, pick, reveal) => {
    let i = -1;
    return html.replace(/<button type="button" class="quiz-option" data-quiz-option="(true|false)">/g, (_, isRight) => {
      i += 1;
      const cls = ['quiz-option', pick === i ? 'is-picked' : '', reveal && isRight === 'true' ? 'is-right' : '', reveal && pick === i && isRight !== 'true' ? 'is-wrong' : ''].filter(Boolean).join(' ');
      return `<button type="button" class="${cls}" data-pick="${i}" aria-pressed="${pick === i}"${reveal ? ' aria-disabled="true"' : ''}>`;
    });
  };
  const onPick = (event) => {
    const option = event.target.closest('[data-pick]');
    if (!option) return;
    setPicks((p) => Object.assign([...p], { [step]: Number(option.dataset.pick) }));
  };

  if (state === 'ready') {
    return (
      <section className="quiz-runner exam" ref={box}>
        <p className="exam-facts">{t.facts(questions.length, minutes, Math.round(PASS * 100))}</p>
        <p className="home-actions"><button type="button" className="demo-button is-primary" onClick={start}>{t.start}</button></p>
      </section>
    );
  }

  if (state === 'done') {
    return (
      <section className="quiz-runner exam" ref={box} aria-live="polite">
        <div className="quiz-score">
          <p className="quiz-score-number">{t.score(right, questions.length, Math.round(score * 100))}</p>
          <p>{score >= PASS ? t.passed : t.failed}</p>
          <p className="home-actions">
            <button type="button" className="demo-button" onClick={start}>{t.again}</button>
            <Link className="demo-button is-primary" href={backHref}>{t.back}</Link>
          </p>
        </div>
        <h2 className="exam-review-title">{t.review}</h2>
        <ol className="exam-review">
          {questions.map((q, i) => (
            <li key={i}>
              <p className="exam-source">{q.lesson} · {picks[i] === undefined ? t.unanswered : picks[i] === q.right ? t.correct : t.wrong}</p>
              <div className="lesson-content exam-question is-review" lang={contentLang} dangerouslySetInnerHTML={{ __html: mark(q.html, picks[i], true).replace('class="quiz-why" hidden', 'class="quiz-why"') }} />
            </li>
          ))}
        </ol>
      </section>
    );
  }

  const answered = picks.filter((p) => p !== undefined).length;
  return (
    <section className="quiz-runner exam" ref={box}>
      <div className="quiz-progress" aria-hidden="true"><span style={{ width: `${(answered / questions.length) * 100}%` }} /></div>
      <p className="exam-bar">
        <span>{t.question(step + 1, questions.length)}</span>
        <span className={`exam-clock ${left < 60 ? 'is-low' : ''}`} role="timer" aria-label={t.timeLeft}>{fmt(left)}</span>
      </p>
      <div className="lesson-content exam-question" lang={contentLang} onClick={onPick} dangerouslySetInnerHTML={{ __html: mark(questions[step].html, picks[step], false) }} />
      <p className="home-actions">
        <button type="button" className="demo-button" onClick={() => setStep((s) => s - 1)} disabled={step === 0}>{t.previous}</button>
        {step + 1 < questions.length ? (
          <button type="button" className="demo-button is-primary" onClick={() => setStep((s) => s + 1)}>{t.next}</button>
        ) : (
          <button type="button" className="demo-button is-primary" onClick={() => setState('done')}>{t.submit(answered, questions.length)}</button>
        )}
      </p>
    </section>
  );
}
