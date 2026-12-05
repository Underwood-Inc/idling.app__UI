import { resolveAuthApiPublicBaseUrl } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import type { IdlingAuthMeResponse } from './types';

export type IdlingAuthMeProbeResult =
  | { kind: 'authenticated'; me: IdlingAuthMeResponse }
  | { kind: 'unauthenticated' }
  | { kind: 'unavailable' };

export async function probeIdlingAuthMeFromBrowser(): Promise<IdlingAuthMeProbeResult> {
  try {
    const response = await fetch(`${resolveAuthApiPublicBaseUrl()}/auth/me`, {
      method: 'GET',
      credentials: 'include',
      headers: { accept: 'application/json' },
      cache: 'no-store',
    });

    if (response.status === 401 || response.status === 403) {
      return { kind: 'unauthenticated' };
    }

    if (!response.ok) {
      return { kind: 'unavailable' };
    }

    const payload = (await response.json()) as IdlingAuthMeResponse;
    const customerId = payload.customerId || payload.sub;
    if (!customerId) {
      return { kind: 'unauthenticated' };
    }

    return { kind: 'authenticated', me: payload };
  } catch {
    return { kind: 'unavailable' };
  }
}

export function shouldClearNextAuthForRemoteIdlingSsoLogout(
  probe: IdlingAuthMeProbeResult
): boolean {
  return probe.kind === 'unauthenticated';
}