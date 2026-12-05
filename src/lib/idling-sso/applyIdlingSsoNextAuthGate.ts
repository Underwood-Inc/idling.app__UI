import type { JWT } from 'next-auth/jwt';
import type { Session } from 'next-auth';
import { buildRequestCookieHeader } from './buildRequestCookieHeader';
import { gateIdlingSsoNextAuthSession } from './gateIdlingSsoNextAuthSession';

export interface ApplyIdlingSsoNextAuthGateInput {
  cookieHeader: string;
}

export async function shouldAllowIdlingSsoNextAuthSession(
  input: ApplyIdlingSsoNextAuthGateInput
): Promise<boolean> {
  const gate = await gateIdlingSsoNextAuthSession({ cookieHeader: input.cookieHeader });
  return gate.allowNextAuthSession;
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