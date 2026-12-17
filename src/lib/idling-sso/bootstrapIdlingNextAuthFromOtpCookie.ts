'use client';

import { getSession, signIn } from 'next-auth/react';
import { fetchIdlingAuthMeFromBrowser } from './fetchIdlingAuthMeFromBrowser';

/** Bridge an existing *.idling.app OTP cookie into a NextAuth session (no second OTP). */
export async function bootstrapIdlingNextAuthFromOtpCookie(): Promise<boolean> {
  const me = await fetchIdlingAuthMeFromBrowser();
  if (!me) {
    return false;
  }

  const customerId = me.customerId || me.sub;
  if (!customerId) {
    return false;
  }

  const result = await signIn('idling-sso', {
    redirect: false,
    email: '',
    customerId: String(customerId),
  });

  if (result?.error) {
    return false;
  }

  await getSession();
  return true;
}