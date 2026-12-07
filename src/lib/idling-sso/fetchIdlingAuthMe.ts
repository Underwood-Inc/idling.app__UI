import { resolveAuthApiMeServerUrl } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import { resolveIdlingSsoServerSession } from './resolveIdlingSsoServerSession';
import type { IdlingAuthMeResponse } from './types';

export interface FetchIdlingAuthMeInput {
  cookieHeader: string | null | undefined;
}

export async function fetchIdlingAuthMeWithCookieHeader(
  cookieHeader: string
): Promise<IdlingAuthMeResponse | null> {
  const response = await fetch(resolveAuthApiMeServerUrl(), {
    method: 'GET',
    headers: {
      cookie: cookieHeader,
      accept: 'application/json',
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as IdlingAuthMeResponse;
  const id = payload.customerId || payload.sub;
  if (!id) {
    return null;
  }

  return payload;
}

function resolveCustomerId(payload: IdlingAuthMeResponse): string | null {
  const id = payload.customerId || payload.sub;
  return id ? String(id) : null;
}

export async function fetchIdlingAuthMe({
  cookieHeader,
}: FetchIdlingAuthMeInput): Promise<IdlingAuthMeResponse | null> {
  const session = await resolveIdlingSsoServerSession({ cookieHeader });
  return session?.me ?? null;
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