import { afterEach, describe, expect, test, vi } from 'vitest';
import { logoutIdlingAuthSession } from './logoutIdlingAuthSession';

describe('logoutIdlingAuthSession', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test('POSTs to same-origin auth-api logout with credentials', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);

    const ok = await logoutIdlingAuthSession();

    expect(ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith('/api/auth-api/auth/logout', {
      method: 'POST',
      credentials: 'include',
      headers: { accept: 'application/json' },
    });
  });

  test('returns false when fetch throws', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));

    expect(await logoutIdlingAuthSession()).toBe(false);
  });
});