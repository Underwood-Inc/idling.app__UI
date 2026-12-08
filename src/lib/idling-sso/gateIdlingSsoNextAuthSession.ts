import { isIdlingSsoAuthEnabled } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import {
  checkIdlingOrgSessionFromCookieHeader,
  shouldAllowNextAuthForOrgCheck,
} from './checkIdlingOrgSession';

export interface GateIdlingSsoNextAuthSessionInput {
  cookieHeader: string;
}

export interface GateIdlingSsoNextAuthSessionResult {
  allowNextAuthSession: boolean;
}

export async function gateIdlingSsoNextAuthSession(
  input: GateIdlingSsoNextAuthSessionInput
): Promise<GateIdlingSsoNextAuthSessionResult> {
  if (!isIdlingSsoAuthEnabled()) {
    return { allowNextAuthSession: true };
  }

  const check = await checkIdlingOrgSessionFromCookieHeader({
    cookieHeader: input.cookieHeader,
  });
  return { allowNextAuthSession: shouldAllowNextAuthForOrgCheck(check) };
}