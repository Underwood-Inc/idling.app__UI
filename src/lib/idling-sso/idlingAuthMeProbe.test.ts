import { afterEach, expect, test, vi } from 'vitest';
import {
  probeIdlingAuthMeFromBrowser,
  shouldClearNextAuthForRemoteIdlingSsoLogout,
} from './idlingAuthMeProbe';

afterEach(() => {
  vi.unstubAllGlobals();
});

test('when /auth/me is 401, probe reports unauthenticated', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ status: 401, ok: false } as Response)
  );

  const result = await probeIdlingAuthMeFromBrowser();

  expect(result).toEqual({ kind: 'unauthenticated' });
  expect(shouldClearNextAuthForRemoteIdlingSsoLogout(result)).toBe(true);
});

test('when /auth/me is 503, probe reports unavailable and does not clear NextAuth', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ status: 503, ok: false } as Response)
  );

  const result = await probeIdlingAuthMeFromBrowser();

  expect(result).toEqual({ kind: 'unavailable' });
  expect(shouldClearNextAuthForRemoteIdlingSsoLogout(result)).toBe(false);
});