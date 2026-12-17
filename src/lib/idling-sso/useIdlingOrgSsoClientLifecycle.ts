'use client';

/**
 * Org SSO client session: one `checkAuth` when NextAuth becomes authenticated,
 * then proactive `refreshAuth` every 14 minutes while the document stays visible.
 * No visibility-change listener — mobile tab focus must not trigger network or RSC refresh.
 */

import { isIdlingSsoClientEnabled } from '@lib/idling-sso/isIdlingSsoClientEnabled';
import { useSession } from 'next-auth/react';
import { useEffect, useRef } from 'react';
import { checkIdlingOrgSessionFromBrowser } from './checkIdlingOrgSession';
import { refreshIdlingAuthSessionFromBrowser } from './refreshIdlingAuthSession';

const PROACTIVE_REFRESH_MS = 14 * 60 * 1000;

export function useIdlingOrgSsoClientLifecycle(): void {
  const { status } = useSession();
  const checkInFlightRef = useRef(false);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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
          scheduleProactiveRefresh();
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

    if (status === 'authenticated') {
      void runOrgCheckAuth();
    } else {
      clearRefreshTimer();
    }

    return () => {
      clearRefreshTimer();
    };
  }, [status]);
}