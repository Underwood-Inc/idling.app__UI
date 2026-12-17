import { performSecureLogout } from '@lib/security/secure-logout';
import { signOut } from 'next-auth/react';

export interface ResetOperatorSiteCachesResult {
  readonly reloaded: boolean;
}

/**
 * Footer “clear site data”: coherent NextAuth sign-out + secure storage/SW wipe,
 * then reload the current document. Does not re-register a service worker.
 */
export async function resetOperatorSiteCaches(): Promise<ResetOperatorSiteCachesResult> {
  await signOut({ redirect: false });
  await performSecureLogout({ level: 'comprehensive' });

  window.location.reload();

  return { reloaded: true };
}