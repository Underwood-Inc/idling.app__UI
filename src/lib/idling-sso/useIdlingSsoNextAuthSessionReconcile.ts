'use client';

import { isIdlingSsoClientEnabled } from '@lib/idling-sso/isIdlingSsoClientEnabled';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef } from 'react';
import { syncIdlingSsoNextAuthOnRemoteLogout } from './syncIdlingSsoNextAuthOnRemoteLogout';

/**
 * Drops the NextAuth session when shared SSO cookies were cleared elsewhere
 * (*.idling.app logout) while this tab still has a NextAuth JWT.
 */
export function useIdlingSsoNextAuthSessionReconcile(): void {
  const router = useRouter();
  const { status } = useSession();
  const reconcileInFlightRef = useRef(false);

  const reconcile = useCallback(async () => {
    if (!isIdlingSsoClientEnabled()) {
      return;
    }
    if (status !== 'authenticated') {
      return;
    }
    if (reconcileInFlightRef.current) {
      return;
    }

    reconcileInFlightRef.current = true;
    try {
      const { signOut } = await import('next-auth/react');
      const cleared = await syncIdlingSsoNextAuthOnRemoteLogout({
        nextAuthStatus: status,
        signOut,
      });
      if (cleared) {
        router.refresh();
      }
    } finally {
      reconcileInFlightRef.current = false;
    }
  }, [router, status]);

  useEffect(() => {
    if (!isIdlingSsoClientEnabled() || status !== 'authenticated') {
      return;
    }

    const onFocus = () => {
      void reconcile();
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void reconcile();
      }
    };

    void reconcile();
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [reconcile, status]);
}