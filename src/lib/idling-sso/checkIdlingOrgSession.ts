import {
  resolveAuthApiMeServerUrl,
  resolveAuthApiPublicBaseUrl,
} from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import { cookieHeaderHasName } from './idlingSsoCookieHeader';
import {
  refreshIdlingAuthSessionFromBrowserWithOutcome,
  refreshIdlingAuthSessionServerWithOutcome,
} from './refreshIdlingAuthSession';
import type { IdlingAuthMeResponse } from './types';

/**
 * `@strixun/auth-store` `checkAuth` port for Idling org SSO.
 *
 * Sequence (README): `GET /auth/me` → on 401 `POST /auth/refresh` (one 5xx retry) → `GET /auth/me`.
 * - `authenticated`: org session confirmed.
 * - `logged_out`: 401/403 after refresh — fleet logout or expired refresh (may clear NextAuth).
 * - `indeterminate`: 5xx/network — do **not** treat as logout (idling keeps NextAuth until confirmed).
 *
 * @see docs/authentication/idling-sso-bridge.mdx
 */
export type CheckIdlingOrgSessionResult =
  | {
      status: 'authenticated';
      me: IdlingAuthMeResponse;
      /** Cookie header to forward upstream after an in-request refresh (server only). */
      cookieHeader?: string;
    }
  | { status: 'logged_out' }
  | { status: 'indeterminate' };

export interface CheckIdlingOrgSessionFromCookieHeaderInput {
  cookieHeader: string | null | undefined;
}

function parseMePayload(
  payload: IdlingAuthMeResponse,
  cookieHeader?: string
): CheckIdlingOrgSessionResult {
  const customerId = payload.customerId || payload.sub;
  if (!customerId) {
    return { status: 'logged_out' };
  }
  return {
    status: 'authenticated',
    me: payload,
    ...(cookieHeader ? { cookieHeader } : {}),
  };
}

async function readMeServer(
  cookieHeader: string
): Promise<CheckIdlingOrgSessionResult> {
  try {
    const response = await fetch(resolveAuthApiMeServerUrl(), {
      method: 'GET',
      headers: {
        cookie: cookieHeader,
        accept: 'application/json',
      },
      cache: 'no-store',
    });

    if (response.status === 401 || response.status === 403) {
      return { status: 'logged_out' };
    }

    if (!response.ok) {
      return { status: 'indeterminate' };
    }

    const payload = (await response.json()) as IdlingAuthMeResponse;
    return parseMePayload(payload, cookieHeader);
  } catch {
    return { status: 'indeterminate' };
  }
}

async function readMeBrowser(): Promise<CheckIdlingOrgSessionResult> {
  try {
    const response = await fetch(`${resolveAuthApiPublicBaseUrl()}/auth/me`, {
      method: 'GET',
      credentials: 'include',
      headers: { accept: 'application/json' },
      cache: 'no-store',
    });

    if (response.status === 401 || response.status === 403) {
      return { status: 'logged_out' };
    }

    if (!response.ok) {
      return { status: 'indeterminate' };
    }

    const payload = (await response.json()) as IdlingAuthMeResponse;
    return parseMePayload(payload);
  } catch {
    return { status: 'indeterminate' };
  }
}

function missingOrgCookies(cookieHeader: string | null | undefined): boolean {
  const trimmed = cookieHeader?.trim();
  if (!trimmed) {
    return true;
  }
  return (
    !cookieHeaderHasName(trimmed, 'auth_token') &&
    !cookieHeaderHasName(trimmed, 'refresh_token')
  );
}

/** Server: NextAuth gate, `authorize`, bridge email. */
export async function checkIdlingOrgSessionFromCookieHeader(
  input: CheckIdlingOrgSessionFromCookieHeaderInput
): Promise<CheckIdlingOrgSessionResult> {
  if (missingOrgCookies(input.cookieHeader)) {
    return { status: 'logged_out' };
  }

  const cookieHeader = input.cookieHeader!.trim();
  const first = await readMeServer(cookieHeader);
  if (first.status === 'authenticated' || first.status === 'indeterminate') {
    return first;
  }

  const refresh = await refreshIdlingAuthSessionServerWithOutcome({ cookieHeader });
  if (refresh.outcome === 'indeterminate') {
    return { status: 'indeterminate' };
  }
  if (refresh.outcome === 'rejected') {
    return { status: 'logged_out' };
  }

  return readMeServer(refresh.cookieHeader);
}

/** Browser: bootstrap, reconcile (`/api/auth-api` same-origin). */
export async function checkIdlingOrgSessionFromBrowser(): Promise<CheckIdlingOrgSessionResult> {
  const first = await readMeBrowser();
  if (first.status === 'authenticated' || first.status === 'indeterminate') {
    return first;
  }

  const refresh = await refreshIdlingAuthSessionFromBrowserWithOutcome();
  if (refresh === 'indeterminate') {
    return { status: 'indeterminate' };
  }
  if (refresh === 'rejected') {
    return { status: 'logged_out' };
  }

  return readMeBrowser();
}

export function isIdlingOrgSessionAuthenticated(
  check: CheckIdlingOrgSessionResult
): check is {
  status: 'authenticated';
  me: IdlingAuthMeResponse;
  cookieHeader?: string;
} {
  return check.status === 'authenticated';
}

/** NextAuth gate + reconcile: only act on confirmed fleet logout. */
export function shouldAllowNextAuthForOrgCheck(
  check: CheckIdlingOrgSessionResult
): boolean {
  return check.status !== 'logged_out';
}

export function shouldClearNextAuthForOrgCheck(
  check: CheckIdlingOrgSessionResult
): boolean {
  return check.status === 'logged_out';
}