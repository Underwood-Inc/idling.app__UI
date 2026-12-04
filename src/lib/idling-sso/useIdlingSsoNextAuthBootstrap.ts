'use client';

import { isIdlingSsoClientEnabled } from '@lib/idling-sso/isIdlingSsoClientEnabled';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { bootstrapIdlingNextAuthFromOtpCookie } from './bootstrapIdlingNextAuthFromOtpCookie';

/**
 * When the user has a valid org OTP cookie (from mods.idling.app, flags, etc.)
 * but no NextAuth session on idling.app, create the session once on load.
 */
export function useIdlingSsoNextAuthBootstrap(): void {
  const router = useRouter();
  const { status } = useSession();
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
    bootstrapAttemptedRef.current = true;

    void bootstrapIdlingNextAuthFromOtpCookie({
      onSessionSynced: () => {
        router.refresh();
      },
    });
  }, [status, router]);
}