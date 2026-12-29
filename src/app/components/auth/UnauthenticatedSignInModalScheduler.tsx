'use client';

import { useUnauthenticatedSignInModalScheduler } from './useUnauthenticatedSignInModalScheduler';

/** Client-only cron-style guest sign-in prompt (no UI). */
export function UnauthenticatedSignInModalScheduler() {
  useUnauthenticatedSignInModalScheduler();
  return null;
}