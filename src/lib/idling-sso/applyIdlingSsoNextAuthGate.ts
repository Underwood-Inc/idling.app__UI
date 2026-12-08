import type { JWT } from 'next-auth/jwt';
import type { Session } from 'next-auth';
import { isIdlingSsoAuthEnabled } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import {
  probeIdlingSsoOrgSessionFromCookieHeader,
  shouldAllowNextAuthForOrgProbe,
  shouldStripNextAuthForOrgProbe,
} from './idlingSsoOrgSessionProbe';

export interface ApplyIdlingSsoNextAuthGateInput {
  cookieHeader: string;
}

export interface IdlingSsoNextAuthGateEvaluation {
  allowSession: boolean;
  stripJwt: boolean;
}

export async function evaluateIdlingSsoNextAuthGate(
  input: ApplyIdlingSsoNextAuthGateInput
): Promise<IdlingSsoNextAuthGateEvaluation> {
  if (!isIdlingSsoAuthEnabled()) {
    return { allowSession: true, stripJwt: false };
  }

  const probe = await probeIdlingSsoOrgSessionFromCookieHeader({
    cookieHeader: input.cookieHeader,
  });
  return {
    allowSession: shouldAllowNextAuthForOrgProbe(probe),
    stripJwt: shouldStripNextAuthForOrgProbe(probe),
  };
}

export async function shouldAllowIdlingSsoNextAuthSession(
  input: ApplyIdlingSsoNextAuthGateInput
): Promise<boolean> {
  const gate = await evaluateIdlingSsoNextAuthGate(input);
  return gate.allowSession;
}

export function emptyGatedNextAuthSession(): Session {
  return {
    expires: new Date(0).toISOString(),
    user: {
      name: null,
      email: null,
      image: null,
    },
  };
}

export function stripGatedNextAuthJwtToken(token: JWT): JWT {
  return {
    ...token,
    databaseId: undefined,
    sub: undefined,
  };
}