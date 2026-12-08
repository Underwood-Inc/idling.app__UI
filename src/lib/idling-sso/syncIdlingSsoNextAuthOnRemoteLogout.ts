import type { SessionContextValue, signOut } from 'next-auth/react';
import { checkIdlingOrgSessionFromBrowser } from './checkIdlingOrgSession';

export interface SyncIdlingSsoNextAuthOnRemoteLogoutDeps {
  nextAuthStatus: SessionContextValue['status'];
  signOut: typeof signOut;
  onCleared?: () => void;
}

/**
 * Drop NextAuth when org `checkAuth` says logged out (me → refresh → me).
 * Idling-only: on `indeterminate` keep NextAuth (dual session); fleet apps only have org cookies.
 */
export async function syncIdlingSsoNextAuthOnRemoteLogout(
  deps: SyncIdlingSsoNextAuthOnRemoteLogoutDeps
): Promise<boolean> {
  if (deps.nextAuthStatus !== 'authenticated') {
    return false;
  }

  const check = await checkIdlingOrgSessionFromBrowser();
  if (check.status !== 'logged_out') {
    return false;
  }

  await deps.signOut({ redirect: false });
  deps.onCleared?.();
  return true;
}