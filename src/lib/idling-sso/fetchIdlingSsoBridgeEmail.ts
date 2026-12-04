import { resolveAuthApiNextauthBridgeServerUrl } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import type { IdlingAuthNextauthBridgeResponse } from './types';

export interface FetchIdlingSsoBridgeEmailInput {
  cookieHeader: string | null | undefined;
}

export async function fetchIdlingSsoBridgeEmail({
  cookieHeader,
}: FetchIdlingSsoBridgeEmailInput): Promise<IdlingAuthNextauthBridgeResponse | null> {
  const trimmed = cookieHeader?.trim();
  if (!trimmed || !/auth_token=/i.test(trimmed)) {
    return null;
  }

  const response = await fetch(resolveAuthApiNextauthBridgeServerUrl(), {
    method: 'GET',
    headers: {
      cookie: trimmed,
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