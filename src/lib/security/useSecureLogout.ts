'use client';

/**
 * Client-Side Secure Logout Hook
 *
 * IMPORTANT: This file contains next-auth/react imports and should only be used
 * in client components to avoid Edge Runtime compatibility issues.
 */

import { beginIdlingSsoLogoutSuppression } from '@lib/idling-sso/idlingSsoBootstrapSuppression';
import { isIdlingSsoClientEnabled } from '@lib/idling-sso/isIdlingSsoClientEnabled';
import { logoutIdlingAuthSession } from '@lib/idling-sso/logoutIdlingAuthSession';
import { useCallback, useState } from 'react';
import { purgeUserScopedClientStorage } from './purgeUserScopedClientStorage';
import { performSecureLogout } from './secure-logout';

export interface UseSecureLogoutState {
  isLoggingOut: boolean;
  secureLogout: (
    options?: Parameters<typeof performSecureLogout>[0]
  ) => Promise<Awaited<ReturnType<typeof performSecureLogout>>>;
}

/**
 * React Hook for Secure Logout
 */
export function useSecureLogout(): UseSecureLogoutState {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const secureLogout = useCallback(
    async (options?: Parameters<typeof performSecureLogout>[0]) => {
      if (typeof window === 'undefined') {
        throw new Error(
          'useSecureLogout can only be used in client components'
        );
      }

      setIsLoggingOut(true);
      beginIdlingSsoLogoutSuppression();

      try {
        if (isIdlingSsoClientEnabled()) {
          await logoutIdlingAuthSession();
        }

        try {
          const { signOut } = await import('next-auth/react');
          await signOut({
            redirect: false,
            callbackUrl: '/',
          });
          await purgeUserScopedClientStorage('sign-out');
        } catch (error) {
          console.warn(
            'NextAuth signOut failed, proceeding with manual logout:',
            error
          );
        }

        return await performSecureLogout(options);
      } catch (error) {
        throw error;
      } finally {
        setIsLoggingOut(false);
      }
    },
    []
  );

  return { isLoggingOut, secureLogout };
}