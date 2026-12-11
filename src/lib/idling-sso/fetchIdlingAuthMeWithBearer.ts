import { resolveAuthApiMeServerUrl } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import type { IdlingAuthMeResponse } from './types';

export interface FetchIdlingAuthMeWithBearerInput {
  accessToken: string;
}

export async function fetchIdlingAuthMeWithBearer({
  accessToken,
}: FetchIdlingAuthMeWithBearerInput): Promise<IdlingAuthMeResponse | null> {
  const token = accessToken.trim();
  if (!token) {
    return null;
  }

  try {
    const response = await fetch(resolveAuthApiMeServerUrl(), {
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

    const payload = (await response.json()) as IdlingAuthMeResponse;
    const customerId = payload.customerId || payload.sub;
    if (!customerId) {
      return null;
    }

    return { ...payload, customerId };
  } catch {
    return null;
  }
}