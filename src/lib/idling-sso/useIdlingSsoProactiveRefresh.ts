'use client';

import { isIdlingSsoClientEnabled } from '@lib/idling-sso/isIdlingSsoClientEnabled';
import { useSession } from 'next-auth/react';
import { useEffect, useRef } from 'react';
import { refreshIdlingAuthSessionFromBrowser } from './refreshIdlingAuthSession';

const PROACTIVE_REFRESH_MS = 14 * 60 * 1000;

/**
 * Keeps org SSO access cookies fresh while the tab is visible (auth-store parity).
 */
export function useIdlingSsoProactiveRefresh(): void {
  const { status } = useSession();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isIdlingSsoClientEnabled() || status !== 'authenticated') {
      return;
    }

    const clearTimer = () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const schedule = () => {
      clearTimer();
      if (typeof document === 'undefined' || document.visibilityState === 'hidden') {
        return;
      }
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        if (document.visibilityState !== 'visible') {
          return;
        }
        void refreshIdlingAuthSessionFromBrowser().finally(() => {
          if (document.visibilityState === 'visible') {
            schedule();
          }
        });
      }, PROACTIVE_REFRESH_MS);
    };

    const onVisibility = () => {
      if (document.hidden) {
        clearTimer();
      } else {
        schedule();
      }
    };

    schedule();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearTimer();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [status]);
}