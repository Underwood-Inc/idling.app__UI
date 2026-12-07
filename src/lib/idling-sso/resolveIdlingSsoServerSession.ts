import { resolveAuthApiNextauthBridgeServerUrl } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import { cookieHeaderHasName } from './idlingSsoCookieHeader';
import { fetchIdlingAuthMeWithCookieHeader } from './fetchIdlingAuthMe';
import { refreshIdlingAuthSessionServer } from './refreshIdlingAuthSession';
import type { IdlingAuthMeResponse, IdlingAuthNextauthBridgeResponse } from './types';

export interface ResolveIdlingSsoServerSessionInput {
  cookieHeader: string | null | undefined;
}

export interface ResolveIdlingSsoServerSessionResult {
  me: IdlingAuthMeResponse;
  cookieHeader: string;
}

export async function resolveIdlingSsoServerSession(
  input: ResolveIdlingSsoServerSessionInput
): Promise<ResolveIdlingSsoServerSessionResult | null> {
  const trimmed = input.cookieHeader?.trim();
  if (!trimmed) {
    return null;
  }

  if (
    !cookieHeaderHasName(trimmed, 'auth_token') &&
    !cookieHeaderHasName(trimmed, 'refresh_token')
  ) {
    return null;
  }

  let headerForUpstream = trimmed;
  let me = await fetchIdlingAuthMeWithCookieHeader(headerForUpstream);
  if (!me) {
    const refresh = await refreshIdlingAuthSessionServer({ cookieHeader: headerForUpstream });
    if (!refresh.refreshed) {
      return null;
    }
    headerForUpstream = refresh.cookieHeader;
    me = await fetchIdlingAuthMeWithCookieHeader(headerForUpstream);
    if (!me) {
      return null;
    }
  }

  return { me, cookieHeader: headerForUpstream };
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