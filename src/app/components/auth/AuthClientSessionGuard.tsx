'use client';

import { useIdlingOrgSsoClientLifecycle } from '@lib/idling-sso/useIdlingOrgSsoClientLifecycle';
import { useIdlingSsoNextAuthBootstrap } from '@lib/idling-sso/useIdlingSsoNextAuthBootstrap';
import { useAuthClientSessionLifecycle } from '@lib/security/useAuthClientSessionLifecycle';

/** Runs global client auth/session hygiene (no UI). Mount inside SessionProvider. */
export function AuthClientSessionGuard() {
  useAuthClientSessionLifecycle();
  useIdlingSsoNextAuthBootstrap();
  useIdlingOrgSsoClientLifecycle();
  return null;
}