'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import posthog from 'posthog-js';
import { dict } from '../lib/i18n.js';

/**
 * Product analytics with PostHog, only after the learner agrees (kept in this
 * browser). Without NEXT_PUBLIC_POSTHOG_KEY nothing loads and track() is a no-op.
 * Cloudflare Web Analytics (cookie-free page views and Core Web Vitals) also loads
 * only after that same "Allow", and only on the production site, so the promise
 * "analytics only with consent" holds for both. The beacon token is public.
 * Microsoft Clarity follows the same rule.
 * Signed-in learners are identified by their Clerk user id, never by email.
 */
const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://eu.i.posthog.com';
const CONSENT = 'simplified-dsa:analytics';
const CF_HOST = 'dsa.tahmid.space';
const CF_TOKEN = '905450e9f5294864b4db46e9cc4358c9';
const onCfHost = () => typeof window !== 'undefined' && window.location.hostname === CF_HOST;

function loadCloudflareBeacon() {
  if (!onCfHost() || document.querySelector('script[data-cf-beacon]')) return;
  const s = document.createElement('script');
  s.defer = true;
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_TOKEN }));
  document.head.appendChild(s);
}

// Microsoft Clarity (session recordings and heatmaps): same rule as the beacon, after "Allow" and on the production site only. The project id is public.
const CLARITY_ID = 'zut8lqft5y';
function loadClarity() {
  if (!onCfHost() || window.clarity) return;
  window.clarity = function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
  document.head.appendChild(s);
  window.clarity('consent');
}
let ready = false;

export function track(event, properties) {
  if (ready) posthog.capture(event, properties);
}

const readConsent = () => {
  try {
    return localStorage.getItem(CONSENT);
  } catch {
    return null;
  }
};

export default function Analytics({ lang }) {
  const t = dict(lang).consent;
  const [consent, setConsent] = useState('unknown');
  const { user } = useUser();
  const pathname = usePathname();

  const [cfHost, setCfHost] = useState(false);
  useEffect(() => {
    setConsent(readConsent() ?? 'ask');
    setCfHost(onCfHost());
  }, []);

  useEffect(() => {
    if (consent !== 'yes') return;
    loadCloudflareBeacon();
    loadClarity();
  }, [consent]);

  useEffect(() => {
    if (!KEY || consent !== 'yes' || ready) return;
    posthog.init(KEY, { api_host: HOST, capture_pageview: false, persistence: 'localStorage+cookie', person_profiles: 'identified_only' });
    ready = true;
  }, [consent]);

  useEffect(() => {
    if (ready && user) posthog.identify(user.id);
  }, [consent, user]);

  useEffect(() => {
    if (ready) posthog.capture('$pageview');
  }, [consent, pathname]);

  const choose = (value) => {
    try {
      localStorage.setItem(CONSENT, value);
    } catch {
      // Not remembered; asked again next visit.
    }
    setConsent(value);
    if (value === 'no' && ready) posthog.opt_out_capturing();
    if (value === 'no' && window.clarity) window.clarity('consent', false);
  };

  // Ask only when something would actually be measured: PostHog is configured, or this is the production site (Cloudflare).
  if ((!KEY && !cfHost) || consent !== 'ask') return null;
  return (
    <div className="consent-banner" role="region" aria-label={t.region}>
      <p>
        {t.text} <a href="/privacy.html">{dict(lang).privacy}</a>
      </p>
      <div className="consent-actions">
        <button type="button" className="demo-button" onClick={() => choose('no')}>{t.no}</button>
        <button type="button" className="demo-button is-primary" onClick={() => choose('yes')}>{t.yes}</button>
      </div>
    </div>
  );
}
