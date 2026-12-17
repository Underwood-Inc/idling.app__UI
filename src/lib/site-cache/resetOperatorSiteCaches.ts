import { purgeUserScopedClientStorage } from '@lib/security/purgeUserScopedClientStorage';
import { performSecureLogout } from '@lib/security/secure-logout';
import { signOut } from 'next-auth/react';

export interface ResetOperatorSiteCachesResult {
  readonly cleared: boolean;
}

/**
 * Footer “clear site data”: sign out + secure storage/SW wipe without reloading the document.
 */
export async function resetOperatorSiteCaches(): Promise<ResetOperatorSiteCachesResult> {
  await signOut({ redirect: false });
  await purgeUserScopedClientStorage('sign-out');
  await performSecureLogout({ level: 'comprehensive' });

  return { cleared: true };
}