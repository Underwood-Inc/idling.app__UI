'use client';

import { useIdlingSsoNextAuthBootstrap } from '@lib/idling-sso/useIdlingSsoNextAuthBootstrap';
import { useIdlingSsoNextAuthSessionReconcile } from '@lib/idling-sso/useIdlingSsoNextAuthSessionReconcile';
import { useIdlingSsoProactiveRefresh } from '@lib/idling-sso/useIdlingSsoProactiveRefresh';
import { useAuthClientSessionLifecycle } from '@lib/security/useAuthClientSessionLifecycle';

/** Runs global client auth/session hygiene (no UI). Mount inside SessionProvider. */
export function AuthClientSessionGuard() {
  useAuthClientSessionLifecycle();
  useIdlingSsoNextAuthBootstrap();
  useIdlingSsoNextAuthSessionReconcile();
  useIdlingSsoProactiveRefresh();
  return null;
}