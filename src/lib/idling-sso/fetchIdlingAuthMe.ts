import { resolveAuthApiUpstreamUrl } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import type { IdlingAuthMeResponse } from './types';

export interface FetchIdlingAuthMeInput {
  cookieHeader: string | null | undefined;
}

function resolveCustomerId(payload: IdlingAuthMeResponse): string | null {
  const id = payload.customerId || payload.sub;
  return id ? String(id) : null;
}

export async function fetchIdlingAuthMe({
  cookieHeader,
}: FetchIdlingAuthMeInput): Promise<IdlingAuthMeResponse | null> {
  const trimmed = cookieHeader?.trim();
  if (!trimmed || !/auth_token=/i.test(trimmed)) {
    return null;
  }

  const upstream = resolveAuthApiUpstreamUrl();
  const response = await fetch(`${upstream}/auth/me`, {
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

  const payload = (await response.json()) as IdlingAuthMeResponse;
  if (!resolveCustomerId(payload)) {
    return null;
  }

  return payload;
}

export function displayNameFromIdlingAuthMe(
  payload: IdlingAuthMeResponse
): string | null {
  return (
    payload.displayName ??
    payload.name ??
    payload.preferred_username ??
    null
  );
}