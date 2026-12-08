import type { SessionContextValue, signOut } from 'next-auth/react';
import { confirmIdlingOrgSessionLoggedOutFromBrowser } from './confirmIdlingOrgSessionLoggedOut';

export interface SyncIdlingSsoNextAuthOnRemoteLogoutDeps {
  nextAuthStatus: SessionContextValue['status'];
  signOut: typeof signOut;
  onCleared?: () => void;
}

/**
 * Drop NextAuth only when org SSO is **confirmed** logged out (double probe).
 * Never on `indeterminate` / one-shot 401 / network errors.
 */
export async function syncIdlingSsoNextAuthOnRemoteLogout(
  deps: SyncIdlingSsoNextAuthOnRemoteLogoutDeps
): Promise<boolean> {
  if (deps.nextAuthStatus !== 'authenticated') {
    return false;
  }

  const definitelyLoggedOut = await confirmIdlingOrgSessionLoggedOutFromBrowser();
  if (!definitelyLoggedOut) {
    return false;
  }

  await deps.signOut({ redirect: false });
  deps.onCleared?.();
  return true;
}