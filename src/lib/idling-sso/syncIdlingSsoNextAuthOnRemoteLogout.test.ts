import { expect, test, vi } from 'vitest';
import { syncIdlingSsoNextAuthOnRemoteLogout } from './syncIdlingSsoNextAuthOnRemoteLogout';

test('when NextAuth is authenticated but SSO probe is unauthenticated, signOut runs', async () => {
  const signOut = vi.fn().mockResolvedValue(undefined);
  const onCleared = vi.fn();

  const cleared = await syncIdlingSsoNextAuthOnRemoteLogout({
    nextAuthStatus: 'authenticated',
    probe: async () => ({ kind: 'unauthenticated' }),
    signOut,
    onCleared,
  });

  expect(cleared).toBe(true);
  expect(signOut).toHaveBeenCalledWith({ redirect: false });
  expect(onCleared).toHaveBeenCalled();
});

test('when SSO probe is still authenticated, signOut is not called', async () => {
  const signOut = vi.fn();

  const cleared = await syncIdlingSsoNextAuthOnRemoteLogout({
    nextAuthStatus: 'authenticated',
    probe: async () => ({
      kind: 'authenticated',
      me: { customerId: 'cust-1' },
    }),
    signOut,
  });

  expect(cleared).toBe(false);
  expect(signOut).not.toHaveBeenCalled();
});