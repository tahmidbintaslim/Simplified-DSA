'use client';
import { useEffect, useState } from 'react';
import { SignInButton, UserButton, useAuth } from '@clerk/nextjs';

/**
 * The account button. It renders only after the page has hydrated: Clerk's
 * UserButton draws different markup on the server and in the browser, which
 * made React throw away and rebuild the whole page for signed-in learners.
 */
export default function AuthSlot({ signInLabel }) {
  const { isLoaded, isSignedIn } = useAuth();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || !isLoaded) return <span className="auth-slot" aria-hidden="true" />;
  return isSignedIn ? (
    <UserButton />
  ) : (
    <SignInButton mode="redirect">
      <button type="button" className="demo-button is-primary">{signInLabel}</button>
    </SignInButton>
  );
}
