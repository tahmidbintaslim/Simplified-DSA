import { LOCALES } from '../lib/i18n.js';
import { allLessons, lessonPath } from '../lib/course.js';

const SITE = 'https://dsa.tahmid.space';
const HUBS = ['', '/simulators', '/quizzes', '/practice'];

/** Every public page in both languages, plus each lesson's address (lessons ask for a free account). */
export default function sitemap() {
  const alternates = (path) => ({ languages: Object.fromEntries(LOCALES.map((lang) => [lang, `${SITE}/${lang}${path}`])) });
  const hubs = HUBS.flatMap((path) => LOCALES.map((lang) => ({ url: `${SITE}/${lang}${path}`, alternates: alternates(path), priority: path ? 0.7 : 1 })));
  const lessons = allLessons('en').flatMap(({ section, lesson }) =>
    LOCALES.map((lang) => ({ url: SITE + lessonPath(lang, section.id, lesson.id), alternates: alternates(`/${section.id}/${lesson.id}`), priority: 0.6 })),
  );
  return [...hubs, ...lessons];
}
