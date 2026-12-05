import type { IdlingAuthMeResponse } from './types';
import { probeIdlingAuthMeFromBrowser } from './idlingAuthMeProbe';

export async function fetchIdlingAuthMeFromBrowser(): Promise<IdlingAuthMeResponse | null> {
  const probe = await probeIdlingAuthMeFromBrowser();
  if (probe.kind !== 'authenticated') {
    return null;
  }
  return probe.me;
}