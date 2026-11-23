'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import CodeLab from './CodeLab.js';
import QuizRunner from './QuizRunner.js';
import Icon from './Icon.js';
import { dict } from '../lib/i18n.js';

/**
 * The lesson's study tools, on the right: write code against tests, take
 * the lesson's quiz, and find problems to solve elsewhere. Docked beside
 * the article on wide screens; a slide-over opened from a launcher on
 * narrower ones. "On this page" lives here too, as the first tab.
 */
export default function StudyPanel({ lang, contentLang, lessonKey, lessonHref, toc, exercises, quizzes, problems, examHref }) {
  const t = dict(lang).study;
  const tabs = [
    ['contents', t.contents, true],
    ['code', t.code, exercises.length > 0],
    ['quiz', t.quiz, quizzes.length > 0],
    ['practice', t.practice, problems.length > 0],
  ].filter(([, , has]) => has);
  const [tab, setTab] = useState('contents');
  const [open, setOpen] = useState(false);

  // Escape closes the slide-over.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const show = (id) => {
    setTab(id);
    setOpen(true);
  };

  return (
    <>
      <div className="study-launcher" role="group" aria-label={t.title}>
        {tabs.filter(([id]) => id !== 'contents').map(([id, label]) => (
          <button key={id} type="button" className="demo-button" onClick={() => show(id)}>{label}</button>
        ))}
      </div>
      {open ? <button type="button" className="study-scrim" aria-label={t.close} onClick={() => setOpen(false)} /> : null}
      <aside className={`study-panel ${open ? 'is-open' : ''}`} aria-label={t.title}>
        <div className="study-tabs" role="tablist" aria-label={t.title}>
          {tabs.map(([id, label]) => (
            <button key={id} type="button" role="tab" id={`study-tab-${id}`} aria-selected={tab === id} aria-controls={`study-pane-${id}`} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
          <button type="button" className="study-close icon-button" aria-label={t.close} onClick={() => setOpen(false)}><Icon name="next" /></button>
        </div>
        <div className="study-pane" role="tabpanel" id={`study-pane-${tab}`} aria-labelledby={`study-tab-${tab}`}>
          {tab === 'contents' ? toc : null}
          {tab === 'code' ? <CodeLab lang={contentLang} lessonKey={lessonKey} exercises={exercises} words={dict(lang).codelab} /> : null}
          {tab === 'quiz' ? (
            <>
              <QuizRunner lang={lang} contentLang={contentLang} lessonKey={lessonKey} quizzes={quizzes} lessonHref={lessonHref} />
              <p className="study-exam">{t.examLead} <Link href={examHref}>{t.examCta} <Icon name="arrowRight" /></Link></p>
            </>
          ) : null}
          {tab === 'practice' ? (
            <>
              <p className="study-lead">{t.practiceLead}</p>
              <ul className="problem-list">
                {problems.map((p) => (
                  <li key={p.url}>
                    <a href={p.url} target="_blank" rel="noopener noreferrer">
                      <strong>{p.title}</strong>
                      <span className="problem-meta"><span className={`problem-level is-${p.level}`}>{t.levels[p.level]}</span> {p.site}</span>
                      <span className="problem-why">{lang === 'bn' ? p.why_bn : p.why_en}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="study-exam"><Link href={`/${lang}/practice`}>{t.allSites} <Icon name="arrowRight" /></Link></p>
            </>
          ) : null}
        </div>
      </aside>
    </>
  );
}
