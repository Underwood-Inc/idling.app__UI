import type { SessionContextValue, signOut } from 'next-auth/react';
import {
  checkIdlingOrgSessionFromBrowser,
  type CheckIdlingOrgSessionResult,
} from './checkIdlingOrgSession';

export interface SyncIdlingSsoNextAuthOnRemoteLogoutDeps {
  nextAuthStatus: SessionContextValue['status'];
  signOut: typeof signOut;
  onCleared?: () => void;
}

export interface SyncIdlingSsoNextAuthOnRemoteLogoutInput {
  readonly deps: SyncIdlingSsoNextAuthOnRemoteLogoutDeps;
  /** When the caller already ran `checkAuth`, pass it to avoid a duplicate round trip. */
  readonly orgCheck?: CheckIdlingOrgSessionResult;
}

/**
 * Drop NextAuth when org `checkAuth` says logged out (me → refresh → me).
 * Idling-only: on `indeterminate` keep NextAuth (dual session); fleet apps only have org cookies.
 */
export async function syncIdlingSsoNextAuthOnRemoteLogout(
  input: SyncIdlingSsoNextAuthOnRemoteLogoutInput
): Promise<boolean> {
  const { deps, orgCheck } = input;

  if (deps.nextAuthStatus !== 'authenticated') {
    return false;
  }

  const check = orgCheck ?? (await checkIdlingOrgSessionFromBrowser());
  if (check.status !== 'logged_out') {
    return false;
  }

  await deps.signOut({ redirect: false });
  deps.onCleared?.();
  return true;
}