import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { fetchIdlingSsoBridgeEmail } from './fetchIdlingSsoBridgeEmail';

describe('fetchIdlingSsoBridgeEmail', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('when cookie header has no auth_token, bridge endpoint is not called', async () => {
    const result = await fetchIdlingSsoBridgeEmail({ cookieHeader: 'other=value' });
    expect(result).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  test('when bridge returns email and customerId, payload is returned', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ customerId: 'c1', sub: 'c1' }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ customerId: 'c1', email: 'a@example.com' }),
      } as Response);

    const result = await fetchIdlingSsoBridgeEmail({
      cookieHeader: 'auth_token=abc',
    });

    expect(result).toEqual({ customerId: 'c1', email: 'a@example.com' });
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});