import { resolveAuthApiPublicBaseUrl } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import type { IdlingAuthMeResponse } from './types';

export async function fetchIdlingAuthMeFromBrowser(): Promise<IdlingAuthMeResponse | null> {
  const response = await fetch(`${resolveAuthApiPublicBaseUrl()}/auth/me`, {
    method: 'GET',
    credentials: 'include',
    headers: { accept: 'application/json' },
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

  return payload;
}