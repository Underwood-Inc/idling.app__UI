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
  const check = await checkIdlingOrgSessionFromCookieHeader({
    cookieHeader: input.cookieHeader,
  });
  return { allowNextAuthSession: shouldAllowNextAuthForOrgCheck(check) };
}