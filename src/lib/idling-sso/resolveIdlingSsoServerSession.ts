import { resolveAuthApiNextauthBridgeServerUrl } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import {
  checkIdlingOrgSessionFromCookieHeader,
  isIdlingOrgSessionAuthenticated,
} from './checkIdlingOrgSession';
import type { IdlingAuthMeResponse, IdlingAuthNextauthBridgeResponse } from './types';

export interface ResolveIdlingSsoServerSessionInput {
  cookieHeader: string | null | undefined;
}

export interface ResolveIdlingSsoServerSessionResult {
  me: IdlingAuthMeResponse;
  cookieHeader: string;
}

/** Confirmed org session for NextAuth `authorize` (null if logged out or indeterminate). */
export async function resolveIdlingSsoServerSession(
  input: ResolveIdlingSsoServerSessionInput
): Promise<ResolveIdlingSsoServerSessionResult | null> {
  const check = await checkIdlingOrgSessionFromCookieHeader(input);
  if (!isIdlingOrgSessionAuthenticated(check)) {
    return null;
  }

  const header =
    check.cookieHeader?.trim() || input.cookieHeader?.trim() || '';
  if (!header) {
    return null;
  }

  return { me: check.me, cookieHeader: header };
}

export async function fetchIdlingSsoBridgeEmailWithSession(
  input: ResolveIdlingSsoServerSessionInput
): Promise<IdlingAuthNextauthBridgeResponse | null> {
  const session = await resolveIdlingSsoServerSession(input);
  if (!session) {
    return null;
  }

  const response = await fetch(resolveAuthApiNextauthBridgeServerUrl(), {
    method: 'GET',
    headers: {
      cookie: session.cookieHeader,
      accept: 'application/json',
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as IdlingAuthNextauthBridgeResponse;
  const customerId = payload.customerId?.trim();
  const email = payload.email?.trim();
  if (!customerId || !email) {
    return null;
  }

  return { customerId, email };
}