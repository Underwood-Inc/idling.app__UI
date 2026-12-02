import { resolveAuthApiPublicBaseUrl } from '@lib/auth-api/resolveAuthApiUpstreamUrl';

/**
 * Clears the org SSO `auth_token` cookie via same-origin proxy.
 * Call before NextAuth `signOut` when Idling SSO is enabled.
 */
export async function logoutIdlingAuthSession(): Promise<boolean> {
  const base = resolveAuthApiPublicBaseUrl();
  try {
    const response = await fetch(`${base}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
      headers: { accept: 'application/json' },
    });
    return response.ok;
  } catch {
    return false;
  }
}