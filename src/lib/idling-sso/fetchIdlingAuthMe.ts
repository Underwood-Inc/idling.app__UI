import {
  checkIdlingOrgSessionFromCookieHeader,
  isIdlingOrgSessionAuthenticated,
} from './checkIdlingOrgSession';
import type { IdlingAuthMeResponse } from './types';

export interface FetchIdlingAuthMeInput {
  cookieHeader: string | null | undefined;
}

export async function fetchIdlingAuthMe({
  cookieHeader,
}: FetchIdlingAuthMeInput): Promise<IdlingAuthMeResponse | null> {
  const check = await checkIdlingOrgSessionFromCookieHeader({ cookieHeader });
  if (!isIdlingOrgSessionAuthenticated(check)) {
    return null;
  }
  return check.me;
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