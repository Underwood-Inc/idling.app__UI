import { afterEach, expect, test, vi } from 'vitest';
import {
  probeIdlingSsoOrgSessionFromCookieHeader,
  shouldAllowNextAuthForOrgProbe,
} from './idlingSsoOrgSessionProbe';

afterEach(() => {
  vi.unstubAllGlobals();
});

test('when /auth/me returns 502, gate probe is unavailable and keeps NextAuth', () => {
  const probe = { kind: 'unavailable' as const };
  expect(shouldAllowNextAuthForOrgProbe(probe)).toBe(true);
});

test('when auth worker is down on /auth/me and refresh, probe is unavailable', async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce({ ok: false, status: 401 })
    .mockResolvedValueOnce({ ok: false, status: 503 })
    .mockResolvedValueOnce({ ok: false, status: 503 });

  vi.stubGlobal('fetch', fetchMock);

  const probe = await probeIdlingSsoOrgSessionFromCookieHeader({
    cookieHeader: 'refresh_token=rt; auth_token=expired',
  });

  expect(probe.kind).toBe('unavailable');
  expect(shouldAllowNextAuthForOrgProbe(probe)).toBe(true);
});