'use client';

/**
 * Org SSO client session: one `checkAuth` when NextAuth becomes authenticated,
 * then proactive `refreshAuth` every 14 minutes while the document stays visible.
 * No visibility-change listener — tab focus must not trigger org checkAuth.
 */

import { isIdlingSsoClientEnabled } from '@lib/idling-sso/isIdlingSsoClientEnabled';
import { useSession } from 'next-auth/react';
import { useEffect, useRef } from 'react';
import { checkIdlingOrgSessionFromBrowser } from './checkIdlingOrgSession';
import { refreshIdlingAuthSessionFromBrowser } from './refreshIdlingAuthSession';
import { syncIdlingSsoNextAuthOnRemoteLogout } from './syncIdlingSsoNextAuthOnRemoteLogout';

const PROACTIVE_REFRESH_MS = 14 * 60 * 1000;

function sessionUserId(session: ReturnType<typeof useSession>['data']): string | null {
  const raw = session?.user?.id;
  if (raw == null) {
    return null;
  }
  const text = String(raw).trim();
  return text.length > 0 ? text : null;
}

export function useIdlingOrgSsoClientLifecycle(): void {
  const { data: session, status } = useSession();
  const userId = sessionUserId(session);
  const checkInFlightRef = useRef(false);
  const orgCheckDoneForUserIdRef = useRef<string | null>(null);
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
          await syncIdlingSsoNextAuthOnRemoteLogout({
            deps: {
              nextAuthStatus: statusRef.current,
              signOut,
              onCleared: clearRefreshTimer,
            },
            orgCheck: check,
          });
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

    if (status === 'unauthenticated') {
      orgCheckDoneForUserIdRef.current = null;
      clearRefreshTimer();
      return () => {
        clearRefreshTimer();
      };
    }

    if (status !== 'authenticated' || !userId) {
      return () => {
        clearRefreshTimer();
      };
    }

    if (orgCheckDoneForUserIdRef.current === userId) {
      return () => {
        clearRefreshTimer();
      };
    }

    orgCheckDoneForUserIdRef.current = userId;
    void runOrgCheckAuth();

    return () => {
      clearRefreshTimer();
    };
  }, [status, userId]);
}