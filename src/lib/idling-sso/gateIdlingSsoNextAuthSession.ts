import { isIdlingSsoAuthEnabled } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import {
  probeIdlingSsoOrgSessionFromCookieHeader,
  shouldAllowNextAuthForOrgProbe,
} from './idlingSsoOrgSessionProbe';

export interface GateIdlingSsoNextAuthSessionInput {
  cookieHeader: string;
}

export interface GateIdlingSsoNextAuthSessionResult {
  allowNextAuthSession: boolean;
}

/**
 * NextAuth JWT can outlive org SSO logout. Before trusting a NextAuth session,
 * confirm shared auth cookies still represent an active org session.
 *
 * Auth worker blips (5xx / network) do not clear NextAuth — only confirmed 401/403 after refresh.
 */
export async function gateIdlingSsoNextAuthSession(
  input: GateIdlingSsoNextAuthSessionInput
): Promise<GateIdlingSsoNextAuthSessionResult> {
  if (!isIdlingSsoAuthEnabled()) {
    return { allowNextAuthSession: true };
  }

  const probe = await probeIdlingSsoOrgSessionFromCookieHeader({
    cookieHeader: input.cookieHeader,
  });
  return { allowNextAuthSession: shouldAllowNextAuthForOrgProbe(probe) };
}