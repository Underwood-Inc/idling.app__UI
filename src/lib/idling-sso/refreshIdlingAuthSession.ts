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

export type RefreshIdlingAuthSessionOutcome = 'ok' | 'rejected' | 'unavailable';

export interface RefreshIdlingAuthSessionServerWithOutcomeResult {
  outcome: RefreshIdlingAuthSessionOutcome;
  cookieHeader: string;
}

const REFRESH_RETRY_DELAY_MS = 400;

let browserRefreshPromise: Promise<RefreshIdlingAuthSessionOutcome> | null = null;

async function postRefreshServer(
  cookieHeader: string
): Promise<{ outcome: RefreshIdlingAuthSessionOutcome; cookieHeader: string }> {
  try {
    const response = await fetch(resolveAuthApiRefreshServerUrl(), {
      method: 'POST',
      headers: { cookie: cookieHeader },
      cache: 'no-store',
    });

    if (response.ok) {
      const setCookies = collectUpstreamSetCookies(response.headers);
      const merged = mergeSetCookiesIntoCookieHeader(cookieHeader, setCookies);
      return { outcome: 'ok', cookieHeader: merged };
    }

    if (response.status === 401 || response.status === 403) {
      return { outcome: 'rejected', cookieHeader };
    }

    return { outcome: 'unavailable', cookieHeader };
  } catch {
    return { outcome: 'unavailable', cookieHeader };
  }
}

export async function refreshIdlingAuthSessionServerWithOutcome(
  input: RefreshIdlingAuthSessionServerInput
): Promise<RefreshIdlingAuthSessionServerWithOutcomeResult> {
  const cookieHeader = input.cookieHeader.trim();
  if (!cookieHeader || !cookieHeaderHasName(cookieHeader, 'refresh_token')) {
    return { outcome: 'rejected', cookieHeader };
  }

  const first = await postRefreshServer(cookieHeader);
  if (first.outcome !== 'unavailable') {
    return first;
  }

  await new Promise((resolve) => setTimeout(resolve, REFRESH_RETRY_DELAY_MS));
  return postRefreshServer(cookieHeader);
}

export async function refreshIdlingAuthSessionServer(
  input: RefreshIdlingAuthSessionServerInput
): Promise<RefreshIdlingAuthSessionServerResult> {
  const result = await refreshIdlingAuthSessionServerWithOutcome(input);
  return {
    refreshed: result.outcome === 'ok',
    cookieHeader: result.cookieHeader,
  };
}

async function postRefreshBrowser(): Promise<RefreshIdlingAuthSessionOutcome> {
  try {
    const response = await fetch(`${resolveAuthApiPublicBaseUrl()}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
    });
    if (response.ok) {
      return 'ok';
    }
    if (response.status === 401 || response.status === 403) {
      return 'rejected';
    }
    return 'unavailable';
  } catch {
    return 'unavailable';
  }
}

export async function refreshIdlingAuthSessionFromBrowserWithOutcome(): Promise<RefreshIdlingAuthSessionOutcome> {
  if (browserRefreshPromise) {
    return browserRefreshPromise;
  }

  browserRefreshPromise = (async () => {
    try {
      const first = await postRefreshBrowser();
      if (first !== 'unavailable') {
        return first;
      }
      await new Promise((resolve) => setTimeout(resolve, REFRESH_RETRY_DELAY_MS));
      return postRefreshBrowser();
    } finally {
      browserRefreshPromise = null;
    }
  })();

  return browserRefreshPromise;
}

/** Same-origin refresh so Set-Cookie reaches the browser (auth-store parity). */
export async function refreshIdlingAuthSessionFromBrowser(): Promise<boolean> {
  const outcome = await refreshIdlingAuthSessionFromBrowserWithOutcome();
  return outcome === 'ok';
}