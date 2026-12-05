import { afterEach, expect, test, vi } from 'vitest';
import { gateIdlingSsoNextAuthSession } from './gateIdlingSsoNextAuthSession';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

test('when SSO is enabled and auth_token is absent, NextAuth session is not allowed', async () => {
  vi.stubEnv('AUTH_USE_IDLING_SSO', 'true');

  const result = await gateIdlingSsoNextAuthSession({
    cookieHeader: 'next-auth.session-token=abc',
  });

  expect(result.allowNextAuthSession).toBe(false);
});

test('when SSO is enabled and /auth/me succeeds, NextAuth session is allowed', async () => {
  vi.stubEnv('AUTH_USE_IDLING_SSO', 'true');

  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ customerId: 'cust-1' }),
    })
  );

  const result = await gateIdlingSsoNextAuthSession({
    cookieHeader: 'auth_token=jwt; other=1',
  });

  expect(result.allowNextAuthSession).toBe(true);
});