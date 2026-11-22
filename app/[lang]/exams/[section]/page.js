import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { dict, isLocale, LOCALES } from '../../../../lib/i18n.js';
import { course, lessonQuizzes } from '../../../../lib/lessons.js';
import ExamRunner from '../../../../components/ExamRunner.js';

export const generateStaticParams = () => LOCALES.flatMap((lang) => course(lang).map((section) => ({ lang, section: section.id })));

export async function generateMetadata({ params }) {
  const { lang, section } = await params;
  const found = isLocale(lang) && course(lang).find((s) => s.id === section);
  return found ? { title: `${dict(lang).exam.title(found.title)} | Simplified DSA` } : {};
}

// Which option is right, read from the rendered question (the Markdown renderer marks it).
const rightIndex = (html) => [...html.matchAll(/data-quiz-option="(true|false)"/g)].findIndex(([, v]) => v === 'true');

export default async function ExamPage({ params }) {
  const { lang, section: sectionId } = await params;
  const section = isLocale(lang) && course(lang).find((s) => s.id === sectionId);
  if (!section) notFound();
  const { userId } = await auth();
  if (!userId) redirect(`/sign-in?redirect_url=${encodeURIComponent(`/${lang}/exams/${sectionId}`)}`);

  const t = dict(lang).exam;
  const questions = section.lessons.flatMap((lesson) =>
    lessonQuizzes(lang, sectionId, lesson.id).quizzes.map((html) => ({ html, right: rightIndex(html), lesson: lesson.title })),
  );
  if (!questions.length) notFound();
  return (
    <main id="main" className="lesson-main hub" tabIndex={-1}>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href={`/${lang}/quizzes`}>{dict(lang).quizzes.back}</Link> <span aria-hidden="true">/</span> <span>{t.title(section.title)}</span>
      </nav>
      <header className="hub-head">
        <h1>{t.title(section.title)}</h1>
        <p className="lead">{t.lead}</p>
      </header>
      {/* About 45 seconds a question: enough to think, not enough to look everything up. */}
      <ExamRunner lang={lang} contentLang={lang} sectionId={sectionId} questions={questions} minutes={Math.ceil((questions.length * 45) / 60)} backHref={`/${lang}/quizzes`} />
    </main>
  );
}
