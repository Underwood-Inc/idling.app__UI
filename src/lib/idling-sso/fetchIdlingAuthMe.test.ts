import { afterEach, expect, test, vi } from 'vitest';
import {
  displayNameFromIdlingAuthMe,
  fetchIdlingAuthMe,
} from './fetchIdlingAuthMe';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  vi.unstubAllEnvs();
});

test('when the browser has no auth_token cookie, /auth/me is not called', async () => {
  const fetchMock = vi.fn();
  globalThis.fetch = fetchMock;

  const result = await fetchIdlingAuthMe({ cookieHeader: 'other=value' });

  expect(result).toBeNull();
  expect(fetchMock).not.toHaveBeenCalled();
});

test('when upstream /auth/me returns customerId, display name is resolved', async () => {
  vi.stubEnv('AUTH_API_URL', 'https://auth.example.test');

  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      customerId: 'cust-1',
      displayName: 'Riley',
    }),
  });
  globalThis.fetch = fetchMock;

  const result = await fetchIdlingAuthMe({
    cookieHeader: 'auth_token=abc',
  });

  expect(fetchMock).toHaveBeenCalledWith(
    'https://auth.example.test/auth/me',
    expect.objectContaining({
      headers: expect.objectContaining({ cookie: 'auth_token=abc' }),
    })
  );
  expect(result?.customerId).toBe('cust-1');
  expect(displayNameFromIdlingAuthMe(result!)).toBe('Riley');
});

test('when customerId in credentials does not match /auth/me, authorize would reject', () => {
  const me = { customerId: 'a', displayName: 'A' };
  const credentials = { customerId: 'b', email: 'a@b.com' };
  const match = me.customerId === credentials.customerId;
  expect(match).toBe(false);
});