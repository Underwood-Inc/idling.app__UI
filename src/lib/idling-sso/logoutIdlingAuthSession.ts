import {
  resolveAuthApiPublicBaseUrl,
} from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import { fetchIdlingAuthMeFromBrowser } from './fetchIdlingAuthMeFromBrowser';

export interface LogoutIdlingAuthSessionResult {
  success: boolean;
  proxyOk: boolean;
  serverAssistOk: boolean;
  meCleared: boolean;
}

function logoutRequestHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    accept: 'application/json',
    'content-type': 'application/json',
  };
  if (typeof window !== 'undefined') {
    headers.Origin = window.location.origin;
  }
  return headers;
}

async function postBrowserAuthLogout(): Promise<boolean> {
  const base = resolveAuthApiPublicBaseUrl();
  try {
    const response = await fetch(`${base}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
      headers: logoutRequestHeaders(),
      body: '{}',
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function postServerAssistLogout(): Promise<boolean> {
  try {
    const response = await fetch('/api/auth/idling-sso-logout', {
      method: 'POST',
      credentials: 'include',
      headers: logoutRequestHeaders(),
      body: '{}',
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Clears the org SSO `auth_token` / `refresh_token` cookies via proxy + server assist.
 * Call before NextAuth `signOut` when Idling SSO is enabled.
 */
export async function logoutIdlingAuthSession(): Promise<LogoutIdlingAuthSessionResult> {
  const proxyOk = await postBrowserAuthLogout();
  let serverAssistOk = false;

  let me = await fetchIdlingAuthMeFromBrowser();
  if (me) {
    serverAssistOk = await postServerAssistLogout();
    me = await fetchIdlingAuthMeFromBrowser();
  }

  const meCleared = !me;
  return {
    success: meCleared,
    proxyOk,
    serverAssistOk,
    meCleared,
  };
}