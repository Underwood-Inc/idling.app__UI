import { afterEach, expect, test, vi } from 'vitest';
import { syncIdlingSsoNextAuthOnRemoteLogout } from './syncIdlingSsoNextAuthOnRemoteLogout';

vi.mock('./checkIdlingOrgSession', () => ({
  checkIdlingOrgSessionFromBrowser: vi.fn(),
}));

import { checkIdlingOrgSessionFromBrowser } from './checkIdlingOrgSession';

afterEach(() => {
  vi.clearAllMocks();
});

test('does not signOut when checkAuth is indeterminate', async () => {
  vi.mocked(checkIdlingOrgSessionFromBrowser).mockResolvedValue({
    status: 'indeterminate',
  });
  const signOut = vi.fn();

  const cleared = await syncIdlingSsoNextAuthOnRemoteLogout({
    nextAuthStatus: 'authenticated',
    signOut,
  });

  expect(cleared).toBe(false);
  expect(signOut).not.toHaveBeenCalled();
});

test('signOut when checkAuth returns logged_out', async () => {
  vi.mocked(checkIdlingOrgSessionFromBrowser).mockResolvedValue({
    status: 'logged_out',
  });
  const signOut = vi.fn().mockResolvedValue(undefined);

  const cleared = await syncIdlingSsoNextAuthOnRemoteLogout({
    nextAuthStatus: 'authenticated',
    signOut,
  });

  expect(cleared).toBe(true);
  expect(signOut).toHaveBeenCalledWith({ redirect: false });
});