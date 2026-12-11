import { Suspense } from 'react';
import { headers } from 'next/headers';
import { ClerkProvider } from '@clerk/nextjs';
import { bnIN } from '@clerk/localizations';
import localFont from 'next/font/local';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '@fontsource-variable/anek-bangla';
import '../src/style.css';
import '../src/widgets/heaps.css';
import '../src/demos/heaps.css';
import '../src/widgets/tries.css';
import '../src/demos/tries.css';
import '../src/widgets/dynamic-programming.css';
import '../src/demos/dynamic-programming.css';
import '../src/widgets/big-o.css';
import '../src/widgets/binary-search-trees.css';
import '../src/widgets/fast-and-slow-pointers.css';
import '../src/widgets/graph-traversal.css';
import '../src/widgets/hash-tables.css';
import '../src/widgets/linked-lists.css';
import '../src/widgets/prefix-sums.css';
import '../src/widgets/sliding-window.css';
import '../src/widgets/sorting.css';
import '../src/widgets/stacks-and-queues.css';
import '../src/widgets/two-pointers.css';
import SiteHeader from '../components/SiteHeader.js';
import SiteFooter from '../components/SiteFooter.js';
import Analytics from '../components/Analytics.js';
import Whimsy from '../components/Whimsy.js';
import { themeScript } from '../components/ThemeToggle.js';
import { dict, isLocale, DEFAULT_LOCALE } from '../lib/i18n.js';

export const metadata = {
  metadataBase: new URL('https://dsa.tahmid.space'),
  title: 'Simplified DSA | Data Structures and Algorithms',
  description: 'Free lessons for complete beginners: plain words, a small example traced by hand, and a demo you drive yourself, one step at a time.',
  icons: { icon: '/icon.png' },
  openGraph: { images: ['/og.png'] },
};

// Preloaded, with a fallback sized to match: without it the page reflowed when Geist arrived.
const geist = localFont({ src: '../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2', weight: '100 900', variable: '--font-geist' });

export default async function RootLayout({ children }) {
  // proxy.js puts the page language on every request.
  const value = (await headers()).get('x-locale');
  const lang = isLocale(value) ? value : DEFAULT_LOCALE;
  return (
    <html lang={lang} className={geist.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Bangla pages fetch their font early, so the text does not reflow when it arrives. */}
        {lang === 'bn' ? <link rel="preload" href="/fonts/anek-bangla-bengali.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /> : null}
      </head>
      <body>
        <ClerkProvider localization={lang === 'bn' ? bnIN : undefined}>
          <a className="skip-link" href="#main">{dict(lang).skip}</a>
          <SiteHeader lang={lang} />
          {children}
          <SiteFooter lang={lang} />
          <Suspense>
            <Analytics lang={lang} />
            <Whimsy />
          </Suspense>
        </ClerkProvider>
        {/* Cloudflare Web Analytics: cookie-free page views and Core Web Vitals (see public/privacy.html). The token is public. */}
        <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "905450e9f5294864b4db46e9cc4358c9"}' />
      </body>
    </html>
  );
}
