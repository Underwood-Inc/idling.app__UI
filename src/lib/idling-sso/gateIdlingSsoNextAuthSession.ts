import { isIdlingSsoAuthEnabled } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import { fetchIdlingAuthMe } from './fetchIdlingAuthMe';

export interface GateIdlingSsoNextAuthSessionInput {
  cookieHeader: string;
}

export interface GateIdlingSsoNextAuthSessionResult {
  allowNextAuthSession: boolean;
}

/**
 * NextAuth JWT can outlive org SSO logout. Before trusting a NextAuth session,
 * confirm shared auth_token + /auth/me still represent an active org session.
 */
export async function gateIdlingSsoNextAuthSession(
  input: GateIdlingSsoNextAuthSessionInput
): Promise<GateIdlingSsoNextAuthSessionResult> {
  if (!isIdlingSsoAuthEnabled()) {
    return { allowNextAuthSession: true };
  }

  const me = await fetchIdlingAuthMe({ cookieHeader: input.cookieHeader });
  return { allowNextAuthSession: me !== null };
}