import { afterEach, expect, test, vi } from 'vitest';
import { gateIdlingSsoNextAuthSession } from './gateIdlingSsoNextAuthSession';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

test('when SSO is enabled and org cookies are absent, NextAuth session is not allowed', async () => {
  vi.stubEnv('AUTH_USE_IDLING_SSO', 'true');

  const result = await gateIdlingSsoNextAuthSession({
    cookieHeader: 'next-auth.session-token=abc',
  });

  expect(result.allowNextAuthSession).toBe(false);
});

test('when access cookie expired but refresh succeeds, NextAuth session is allowed', async () => {
  vi.stubEnv('AUTH_USE_IDLING_SSO', 'true');

  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce({ ok: false, status: 401 })
    .mockResolvedValueOnce({
      ok: true,
      headers: {
        getSetCookie: () => ['auth_token=new-jwt; Domain=.idling.app; Path=/'],
      },
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ customerId: 'cust-1' }),
    });

  vi.stubGlobal('fetch', fetchMock);

  const result = await gateIdlingSsoNextAuthSession({
    cookieHeader: 'refresh_token=rt; next-auth.session-token=abc',
  });

  expect(result.allowNextAuthSession).toBe(true);
  expect(fetchMock).toHaveBeenCalledTimes(3);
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