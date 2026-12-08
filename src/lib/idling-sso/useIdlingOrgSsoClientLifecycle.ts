'use client';

/**
 * Org SSO client lifecycle — `@strixun/auth-store` parity on `/api/auth-api`:
 * checkAuth on mount + tab wake, 14min proactive refresh, optional confirmed fleet logout sync.
 */

import { isIdlingSsoClientEnabled } from '@lib/idling-sso/isIdlingSsoClientEnabled';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { checkIdlingOrgSessionFromBrowser } from './checkIdlingOrgSession';
import { refreshIdlingAuthSessionFromBrowser } from './refreshIdlingAuthSession';
import { syncIdlingSsoNextAuthOnRemoteLogout } from './syncIdlingSsoNextAuthOnRemoteLogout';

const PROACTIVE_REFRESH_MS = 14 * 60 * 1000;

export function useIdlingOrgSsoClientLifecycle(): void {
  const router = useRouter();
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
          const cleared = await syncIdlingSsoNextAuthOnRemoteLogout({
            nextAuthStatus: 'authenticated',
            signOut,
          });
          if (cleared) {
            router.refresh();
          }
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
      } else {
        void runOrgCheckAuth();
      }
    };

    if (status === 'authenticated') {
      void runOrgCheckAuth();
    } else {
      clearRefreshTimer();
    }

    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      clearRefreshTimer();
    };
  }, [router, status]);
}