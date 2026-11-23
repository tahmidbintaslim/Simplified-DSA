import Link from 'next/link';
import { notFound } from 'next/navigation';
import { dict, isLocale, LOCALES } from '../../../lib/i18n.js';
import { course, lessonPath } from '../../../lib/course.js';
import { problems, sites } from '../../../src/content/practice.js';

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return { title: `${dict(lang).practice.title} | Simplified DSA` };
}

// Public, like the other hubs: where to solve problems, and which ones go with each lesson.
export default async function PracticePage({ params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = dict(lang).practice;
  const levels = dict(lang).study.levels;
  const note = (item, key) => item[`${key}_${lang}`] ?? item[`${key}_en`];
  return (
    <main id="main" className="lesson-main hub" tabIndex={-1}>
      <header className="hub-head">
        <h1>{t.title}</h1>
        <p className="lead">{t.lead}</p>
      </header>
      <section className="hub-section" aria-labelledby="practice-sites">
        <h2 id="practice-sites">{t.sitesTitle}</h2>
        <ul className="hub-grid">
          {sites.map((site) => (
            <li key={site.url}>
              <a className="hub-card site-card" href={site.url} target="_blank" rel="noopener noreferrer">
                <span className="hub-tag">{t.kinds[site.kind]} · {t.free[site.free]}</span>
                <strong>{site.name}</strong>
                <span className="hub-text">{note(site, 'note')}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      {course(lang).map((section) => (
        <section key={section.id} className="hub-section" aria-labelledby={`p-${section.id}`}>
          <h2 id={`p-${section.id}`}>{section.title}</h2>
          {section.lessons.filter((lesson) => problems[lesson.id]?.length).map((lesson) => (
            <div key={lesson.id} className="practice-lesson">
              <h3><Link href={lessonPath(lang, section.id, lesson.id)}>{lesson.title}</Link></h3>
              <ul className="problem-list is-wide">
                {problems[lesson.id].map((p) => (
                  <li key={p.url}>
                    <a href={p.url} target="_blank" rel="noopener noreferrer">
                      <strong>{p.title}</strong>
                      <span className="problem-meta"><span className={`problem-level is-${p.level}`}>{levels[p.level]}</span> {p.site}</span>
                      <span className="problem-why">{note(p, 'why')}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}
