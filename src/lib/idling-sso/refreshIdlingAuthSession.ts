import { collectUpstreamSetCookies } from '@lib/auth-api/credentialProxy';
import {
  resolveAuthApiPublicBaseUrl,
  resolveAuthApiRefreshServerUrl,
} from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import { mergeSetCookiesIntoCookieHeader } from './mergeSetCookiesIntoCookieHeader';
import { cookieHeaderHasName } from './idlingSsoCookieHeader';

export interface RefreshIdlingAuthSessionServerInput {
  cookieHeader: string;
}

export interface RefreshIdlingAuthSessionServerResult {
  refreshed: boolean;
  cookieHeader: string;
}

let browserRefreshPromise: Promise<boolean> | null = null;

export async function refreshIdlingAuthSessionServer(
  input: RefreshIdlingAuthSessionServerInput
): Promise<RefreshIdlingAuthSessionServerResult> {
  const cookieHeader = input.cookieHeader.trim();
  if (!cookieHeader || !cookieHeaderHasName(cookieHeader, 'refresh_token')) {
    return { refreshed: false, cookieHeader };
  }

  const response = await fetch(resolveAuthApiRefreshServerUrl(), {
    method: 'POST',
    headers: { cookie: cookieHeader },
    cache: 'no-store',
  });

  if (!response.ok) {
    return { refreshed: false, cookieHeader };
  }

  const setCookies = collectUpstreamSetCookies(response.headers);
  const merged = mergeSetCookiesIntoCookieHeader(cookieHeader, setCookies);
  return { refreshed: true, cookieHeader: merged };
}

/** Same-origin refresh so Set-Cookie reaches the browser (auth_store parity). */
export async function refreshIdlingAuthSessionFromBrowser(): Promise<boolean> {
  if (browserRefreshPromise) {
    return browserRefreshPromise;
  }

  browserRefreshPromise = (async () => {
    try {
      const response = await fetch(`${resolveAuthApiPublicBaseUrl()}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        cache: 'no-store',
      });
      return response.ok;
    } catch {
      return false;
    } finally {
      browserRefreshPromise = null;
    }
  })();

  return browserRefreshPromise;
}