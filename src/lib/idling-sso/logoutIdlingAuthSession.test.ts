import { afterEach, describe, expect, test, vi } from 'vitest';
import { logoutIdlingAuthSession } from './logoutIdlingAuthSession';

describe('logoutIdlingAuthSession', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test('POSTs logout with origin and verifies /auth/me is cleared', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({ ok: true });
    vi.stubGlobal('fetch', fetchMock);

    const result = await logoutIdlingAuthSession();

    expect(result.meCleared).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith('/api/auth-api/auth/logout', {
      method: 'POST',
      credentials: 'include',
      headers: expect.objectContaining({
        accept: 'application/json',
        Origin: expect.any(String),
      }),
      body: '{}',
    });
  });

  test('returns meCleared false when session persists after logout attempts', async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (String(url).includes('/auth/me')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ customerId: 'c1', sub: 'c1' }),
        });
      }
      return Promise.resolve({ ok: true });
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await logoutIdlingAuthSession();

    expect(result.meCleared).toBe(false);
    expect(result.success).toBe(false);
  });
});