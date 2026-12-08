import { afterEach, expect, test, vi } from 'vitest';
import { syncIdlingSsoNextAuthOnRemoteLogout } from './syncIdlingSsoNextAuthOnRemoteLogout';

vi.mock('./confirmIdlingOrgSessionLoggedOut', () => ({
  confirmIdlingOrgSessionLoggedOutFromBrowser: vi.fn(),
}));

import { confirmIdlingOrgSessionLoggedOutFromBrowser } from './confirmIdlingOrgSessionLoggedOut';

afterEach(() => {
  vi.clearAllMocks();
});

test('does not signOut when org logout is not confirmed', async () => {
  vi.mocked(confirmIdlingOrgSessionLoggedOutFromBrowser).mockResolvedValue(false);
  const signOut = vi.fn();

  const cleared = await syncIdlingSsoNextAuthOnRemoteLogout({
    nextAuthStatus: 'authenticated',
    signOut,
  });

  expect(cleared).toBe(false);
  expect(signOut).not.toHaveBeenCalled();
});

test('signOut when org logout is confirmed twice', async () => {
  vi.mocked(confirmIdlingOrgSessionLoggedOutFromBrowser).mockResolvedValue(true);
  const signOut = vi.fn().mockResolvedValue(undefined);

  const cleared = await syncIdlingSsoNextAuthOnRemoteLogout({
    nextAuthStatus: 'authenticated',
    signOut,
  });

  expect(cleared).toBe(true);
  expect(signOut).toHaveBeenCalledWith({ redirect: false });
});