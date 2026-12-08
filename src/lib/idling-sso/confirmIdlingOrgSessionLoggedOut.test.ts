import { afterEach, expect, test, vi } from 'vitest';
import { confirmIdlingOrgSessionLoggedOutFromBrowser } from './confirmIdlingOrgSessionLoggedOut';

vi.mock('./checkIdlingOrgSession', () => ({
  checkIdlingOrgSessionFromBrowser: vi.fn(),
}));

import { checkIdlingOrgSessionFromBrowser } from './checkIdlingOrgSession';

afterEach(() => {
  vi.clearAllMocks();
});

test('returns false when first probe is indeterminate', async () => {
  vi.mocked(checkIdlingOrgSessionFromBrowser).mockResolvedValueOnce({
    status: 'indeterminate',
  });

  expect(await confirmIdlingOrgSessionLoggedOutFromBrowser()).toBe(false);
  expect(checkIdlingOrgSessionFromBrowser).toHaveBeenCalledTimes(1);
});

test('returns true only when two probes are logged_out', async () => {
  vi.mocked(checkIdlingOrgSessionFromBrowser)
    .mockResolvedValueOnce({ status: 'logged_out' })
    .mockResolvedValueOnce({ status: 'logged_out' });

  expect(await confirmIdlingOrgSessionLoggedOutFromBrowser()).toBe(true);
  expect(checkIdlingOrgSessionFromBrowser).toHaveBeenCalledTimes(2);
});