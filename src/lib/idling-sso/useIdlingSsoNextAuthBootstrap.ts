'use client';

import { isIdlingSsoClientEnabled } from '@lib/idling-sso/isIdlingSsoClientEnabled';
import { shouldSuppressIdlingSsoBootstrap } from '@lib/idling-sso/idlingSsoBootstrapSuppression';
import { useSession } from 'next-auth/react';
import { useEffect, useRef } from 'react';
import { bootstrapIdlingNextAuthFromOtpCookie } from './bootstrapIdlingNextAuthFromOtpCookie';
import { fetchIdlingAuthMeFromBrowser } from './fetchIdlingAuthMeFromBrowser';
import { refetchIdlingClientAuthSession } from './refetchIdlingClientAuthSession';

/**
 * When the user has a valid org OTP cookie (from mods.idling.app, flags, etc.)
 * but no NextAuth session on idling.app, create the session once on load.
 */
export function useIdlingSsoNextAuthBootstrap(): void {
  const { status, update } = useSession();
  const bootstrapAttemptedRef = useRef(false);

  useEffect(() => {
    if (!isIdlingSsoClientEnabled()) {
      return;
    }
    if (status !== 'unauthenticated') {
      return;
    }
    if (bootstrapAttemptedRef.current) {
      return;
    }
    if (shouldSuppressIdlingSsoBootstrap()) {
      return;
    }

    void (async () => {
      const me = await fetchIdlingAuthMeFromBrowser();
      if (!me) {
        return;
      }
      if (bootstrapAttemptedRef.current) {
        return;
      }
      bootstrapAttemptedRef.current = true;
      const bridged = await bootstrapIdlingNextAuthFromOtpCookie();
      if (bridged) {
        await refetchIdlingClientAuthSession({ update });
      }
    })();
  }, [status, update]);
}