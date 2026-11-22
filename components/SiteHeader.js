import Link from 'next/link';
import AuthSlot from './AuthSlot.js';
import { course, lessonPath } from '../lib/course.js';
import { dict } from '../lib/i18n.js';
import LangSwitch from './LangSwitch.js';
import SearchDialog from './SearchDialog.js';
import { searchItems } from '../lib/search.js';
import ThemeToggle from './ThemeToggle.js';

export default function SiteHeader({ lang }) {
  const t = dict(lang);
  const first = course(lang)[0];
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="brand" href={`/${lang}`}>
          <img src="/icon.png" alt="" width="28" height="28" />
          <span>Simplified DSA</span>
        </Link>
        <nav className="topnav" aria-label="Site">
          <Link href={`/${lang}#course-map`}>{t.courseMap}</Link>
          <Link href={lessonPath(lang, first.id, first.lessons[0].id)}>{t.lessons}</Link>
          <Link href={`/${lang}/simulators`}>{t.simulators.nav}</Link>
          <Link href={`/${lang}/quizzes`}>{t.quizzes.nav}</Link>
          <Link href={`/${lang}/practice`}>{t.practice.nav}</Link>
        </nav>
        <div className="topbar-actions">
          <SearchDialog lang={lang} items={searchItems(lang)} />
          <LangSwitch lang={lang} />
          <ThemeToggle labels={[t.switchTheme(false), t.switchTheme(true)]} />
          <AuthSlot signInLabel={t.signIn} />
        </div>
      </div>
    </header>
  );
}
