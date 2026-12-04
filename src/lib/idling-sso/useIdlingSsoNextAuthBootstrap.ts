'use client';

import { isIdlingSsoClientEnabled } from '@lib/idling-sso/isIdlingSsoClientEnabled';
import { signIn, useSession } from 'next-auth/react';
import { useEffect, useRef } from 'react';
import { bootstrapIdlingNextAuthFromOtpCookie } from './bootstrapIdlingNextAuthFromOtpCookie';

/**
 * When the user has a valid org OTP cookie (from mods.idling.app, flags, etc.)
 * but no NextAuth session on idling.app, create the session once on load.
 */
export function useIdlingSsoNextAuthBootstrap(): void {
  const { status } = useSession();
  const bootstrapStartedRef = useRef(false);

  useEffect(() => {
    if (!isIdlingSsoClientEnabled()) {
      return;
    }
    if (status !== 'unauthenticated') {
      return;
    }
    if (bootstrapStartedRef.current) {
      return;
    }
    bootstrapStartedRef.current = true;

    void bootstrapIdlingNextAuthFromOtpCookie({ signIn });
  }, [status]);
}