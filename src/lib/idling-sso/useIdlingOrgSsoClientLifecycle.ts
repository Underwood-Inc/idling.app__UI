'use client';

/**
 * Org SSO — `@strixun/auth-store` adapter parity (`checkAuth` + 14min `refreshAuth` + visibility timer).
 */

import { isIdlingSsoClientEnabled } from '@lib/idling-sso/isIdlingSsoClientEnabled';
import { useSession } from 'next-auth/react';
import { useEffect, useRef } from 'react';
import { checkIdlingOrgSessionFromBrowser } from './checkIdlingOrgSession';
import { refreshIdlingAuthSessionFromBrowser } from './refreshIdlingAuthSession';
const PROACTIVE_REFRESH_MS = 14 * 60 * 1000;
/** Avoid org `checkAuth` + session churn on every mobile tab focus. */
const VISIBILITY_CHECK_COOLDOWN_MS = 60 * 1000;

export function useIdlingOrgSsoClientLifecycle(): void {
  const { status } = useSession();
  const checkInFlightRef = useRef(false);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastVisibilityCheckAtRef = useRef(0);
  const statusRef = useRef(status);
  statusRef.current = status;

  useEffect(() => {
    if (!isIdlingSsoClientEnabled()) {
      return;
    }

    const clearRefreshTimer = () => {
      if (refreshTimerRef.current !== null) {
        clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    };

    const scheduleProactiveRefresh = () => {
      clearRefreshTimer();
      if (typeof document === 'undefined' || document.visibilityState === 'hidden') {
        return;
      }
      if (statusRef.current !== 'authenticated') {
        return;
      }
      refreshTimerRef.current = setTimeout(() => {
        refreshTimerRef.current = null;
        if (document.visibilityState !== 'visible' || statusRef.current !== 'authenticated') {
          return;
        }
        void refreshIdlingAuthSessionFromBrowser().finally(() => {
          scheduleProactiveRefresh();
        });
      }, PROACTIVE_REFRESH_MS);
    };

    const runOrgCheckAuth = async () => {
      if (statusRef.current !== 'authenticated') {
        return;
      }
      if (checkInFlightRef.current) {
        return;
      }
      checkInFlightRef.current = true;
      try {
        const check = await checkIdlingOrgSessionFromBrowser();
        if (check.status === 'logged_out') {
          const { signOut } = await import('next-auth/react');
          await signOut({ redirect: false });
          clearRefreshTimer();
          return;
        }
        if (check.status === 'authenticated') {
          scheduleProactiveRefresh();
        }
        if (check.status === 'indeterminate') {
          void refreshIdlingAuthSessionFromBrowser().finally(() => {
            scheduleProactiveRefresh();
          });
        }
      } finally {
        checkInFlightRef.current = false;
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        clearRefreshTimer();
        return;
      }

      const now = Date.now();
      if (now - lastVisibilityCheckAtRef.current < VISIBILITY_CHECK_COOLDOWN_MS) {
        return;
      }
      lastVisibilityCheckAtRef.current = now;
      void runOrgCheckAuth();
    };

    if (status === 'authenticated') {
      lastVisibilityCheckAtRef.current = Date.now();
      void runOrgCheckAuth();
    } else {
      clearRefreshTimer();
    }

    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      clearRefreshTimer();
    };
  }, [status]);
}