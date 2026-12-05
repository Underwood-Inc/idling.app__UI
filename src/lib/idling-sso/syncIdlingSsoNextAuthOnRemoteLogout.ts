import type { SessionContextValue } from 'next-auth/react';
import {
  probeIdlingAuthMeFromBrowser,
  shouldClearNextAuthForRemoteIdlingSsoLogout,
} from './idlingAuthMeProbe';

export interface SyncIdlingSsoNextAuthOnRemoteLogoutDeps {
  nextAuthStatus: SessionContextValue['status'];
  probe?: typeof probeIdlingAuthMeFromBrowser;
  signOut: (options?: { redirect: boolean }) => Promise<unknown>;
  onCleared?: () => void;
}

/**
 * When the org SSO cookie was cleared on another *.idling.app tab/app, drop the
 * local NextAuth session so UI matches shared logout.
 */
export async function syncIdlingSsoNextAuthOnRemoteLogout(
  deps: SyncIdlingSsoNextAuthOnRemoteLogoutDeps
): Promise<boolean> {
  if (deps.nextAuthStatus !== 'authenticated') {
    return false;
  }

  const probe = deps.probe ?? probeIdlingAuthMeFromBrowser;
  const result = await probe();
  if (!shouldClearNextAuthForRemoteIdlingSsoLogout(result)) {
    return false;
  }

  await deps.signOut({ redirect: false });
  deps.onCleared?.();
  return true;
}