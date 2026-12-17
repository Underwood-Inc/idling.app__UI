import { checkIdlingOrgSessionFromBrowser } from './checkIdlingOrgSession';
import type { IdlingAuthMeResponse } from './types';

export async function fetchIdlingAuthMeFromBrowser(): Promise<IdlingAuthMeResponse | null> {
  const check = await checkIdlingOrgSessionFromBrowser();
  if (check.status !== 'authenticated') {
    return null;
  }
  return check.me;
}