import {
  checkIdlingOrgSessionFromBrowser,
  shouldClearNextAuthForOrgCheck,
  type CheckIdlingOrgSessionResult,
} from './checkIdlingOrgSession';
import type { IdlingAuthMeResponse } from './types';

/**
 * @deprecated Use {@link checkIdlingOrgSessionFromBrowser} — kept for reconcile tests/naming.
 */
export type IdlingAuthMeProbeResult =
  | { kind: 'authenticated'; me: IdlingAuthMeResponse }
  | { kind: 'unauthenticated' }
  | { kind: 'unavailable' };

function toProbeResult(
  check: CheckIdlingOrgSessionResult
): IdlingAuthMeProbeResult {
  if (check.status === 'authenticated') {
    return { kind: 'authenticated', me: check.me };
  }
  if (check.status === 'logged_out') {
    return { kind: 'unauthenticated' };
  }
  return { kind: 'unavailable' };
}

export async function probeIdlingAuthMeFromBrowser(): Promise<IdlingAuthMeProbeResult> {
  return toProbeResult(await checkIdlingOrgSessionFromBrowser());
}

export function shouldClearNextAuthForRemoteIdlingSsoLogout(
  probe: IdlingAuthMeProbeResult
): boolean {
  return probe.kind === 'unauthenticated';
}