import { resolveAuthApiNextauthBridgeServerUrl } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import type { IdlingAuthNextauthBridgeResponse } from './types';

export interface FetchIdlingSsoBridgeWithBearerInput {
  accessToken: string;
}

/** Server-side: email for Postgres linking (native clients use Bearer, not cookies). */
export async function fetchIdlingSsoBridgeWithBearer({
  accessToken,
}: FetchIdlingSsoBridgeWithBearerInput): Promise<IdlingAuthNextauthBridgeResponse | null> {
  const token = accessToken.trim();
  if (!token) {
    return null;
  }

  try {
    const response = await fetch(resolveAuthApiNextauthBridgeServerUrl(), {
      method: 'GET',
      headers: {
        accept: 'application/json',
        authorization: `Bearer ${token}`,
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
  } catch {
    return null;
  }
}