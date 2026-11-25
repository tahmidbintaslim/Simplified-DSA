'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { dict, isLocale, DEFAULT_LOCALE } from '../../lib/i18n.js';

/**
 * Shown in place of a page that threw (a database timeout, a bug in a demo).
 * The header and footer stay, so the learner can still find their way, and
 * "Try again" re-fetches the page without a full reload.
 */
export default function PageError({ error, retry }) {
  const { lang: value } = useParams();
  const lang = isLocale(value) ? value : DEFAULT_LOCALE;
  const t = dict(lang).error;
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main id="main" className="lesson-main">
      <article className="lesson-content" role="alert">
        <h1>{t.title}</h1>
        <p>{t.text}</p>
        <p className="home-actions">
          <button type="button" className="demo-button is-primary" onClick={() => retry()}>{t.retry}</button>
          <Link className="demo-button" href={`/${lang}`}>{t.back}</Link>
        </p>
      </article>
    </main>
  );
}
