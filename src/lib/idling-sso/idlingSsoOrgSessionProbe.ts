import { resolveAuthApiMeServerUrl } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import { cookieHeaderHasName } from './idlingSsoCookieHeader';
import { refreshIdlingAuthSessionServerWithOutcome } from './refreshIdlingAuthSession';
import type { IdlingAuthMeResponse } from './types';

export type IdlingSsoOrgSessionProbeResult =
  | { kind: 'authenticated'; me: IdlingAuthMeResponse }
  | { kind: 'unauthenticated' }
  | { kind: 'unavailable' };

export interface ProbeIdlingSsoOrgSessionFromCookieHeaderInput {
  cookieHeader: string | null | undefined;
}

function parseMePayload(payload: IdlingAuthMeResponse): IdlingSsoOrgSessionProbeResult {
  const customerId = payload.customerId || payload.sub;
  if (!customerId) {
    return { kind: 'unauthenticated' };
  }
  return { kind: 'authenticated', me: payload };
}

async function readMeFromServer(
  cookieHeader: string
): Promise<IdlingSsoOrgSessionProbeResult> {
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
      return { kind: 'unauthenticated' };
    }

    if (!response.ok) {
      return { kind: 'unavailable' };
    }

    const payload = (await response.json()) as IdlingAuthMeResponse;
    return parseMePayload(payload);
  } catch {
    return { kind: 'unavailable' };
  }
}

/**
 * Server org-session probe for NextAuth gate — distinguishes real logout from auth blips.
 */
export async function probeIdlingSsoOrgSessionFromCookieHeader({
  cookieHeader,
}: ProbeIdlingSsoOrgSessionFromCookieHeaderInput): Promise<IdlingSsoOrgSessionProbeResult> {
  const trimmed = cookieHeader?.trim();
  if (!trimmed) {
    return { kind: 'unauthenticated' };
  }

  if (
    !cookieHeaderHasName(trimmed, 'auth_token') &&
    !cookieHeaderHasName(trimmed, 'refresh_token')
  ) {
    return { kind: 'unauthenticated' };
  }

  const first = await readMeFromServer(trimmed);
  if (first.kind === 'authenticated' || first.kind === 'unavailable') {
    return first;
  }

  const refresh = await refreshIdlingAuthSessionServerWithOutcome({
    cookieHeader: trimmed,
  });
  if (refresh.outcome === 'unavailable') {
    return { kind: 'unavailable' };
  }
  if (refresh.outcome === 'rejected') {
    return { kind: 'unauthenticated' };
  }

  return readMeFromServer(refresh.cookieHeader);
}

export function shouldAllowNextAuthForOrgProbe(
  probe: IdlingSsoOrgSessionProbeResult
): boolean {
  if (probe.kind === 'authenticated' || probe.kind === 'unavailable') {
    return true;
  }
  return false;
}

export function shouldStripNextAuthForOrgProbe(
  probe: IdlingSsoOrgSessionProbeResult
): boolean {
  return probe.kind === 'unauthenticated';
}