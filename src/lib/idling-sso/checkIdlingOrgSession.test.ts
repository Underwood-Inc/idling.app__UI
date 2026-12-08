import { afterEach, expect, test, vi } from 'vitest';
import {
  checkIdlingOrgSessionFromCookieHeader,
  shouldAllowNextAuthForOrgCheck,
} from './checkIdlingOrgSession';

afterEach(() => {
  vi.unstubAllGlobals();
});

test('when auth worker returns 502, org check is indeterminate and NextAuth stays allowed', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ ok: false, status: 502 })
  );

  const check = await checkIdlingOrgSessionFromCookieHeader({
    cookieHeader: 'auth_token=x',
  });

  expect(check.status).toBe('indeterminate');
  expect(shouldAllowNextAuthForOrgCheck(check)).toBe(true);
});

test('when access token expired but refresh succeeds, org check is authenticated', async () => {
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

  const check = await checkIdlingOrgSessionFromCookieHeader({
    cookieHeader: 'refresh_token=rt; auth_token=expired',
  });

  expect(check.status).toBe('authenticated');
  expect(shouldAllowNextAuthForOrgCheck(check)).toBe(true);
});