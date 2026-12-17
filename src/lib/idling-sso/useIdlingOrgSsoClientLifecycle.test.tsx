/** @vitest-environment jsdom */
import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { useIdlingOrgSsoClientLifecycle } from './useIdlingOrgSsoClientLifecycle';

const checkAuthMock = vi.fn();
const refreshAuthMock = vi.fn();

vi.mock('@lib/idling-sso/isIdlingSsoClientEnabled', () => ({
  isIdlingSsoClientEnabled: () => true,
}));

vi.mock('next-auth/react', () => ({
  useSession: vi.fn(),
}));

vi.mock('./checkIdlingOrgSession', () => ({
  checkIdlingOrgSessionFromBrowser: () => checkAuthMock(),
}));

vi.mock('./refreshIdlingAuthSession', () => ({
  refreshIdlingAuthSessionFromBrowser: () => refreshAuthMock(),
}));

import { useSession } from 'next-auth/react';

describe('useIdlingOrgSsoClientLifecycle', () => {
  const addVisibilityListener = vi.spyOn(document, 'addEventListener');

  beforeEach(() => {
    checkAuthMock.mockReset();
    refreshAuthMock.mockReset();
    addVisibilityListener.mockClear();
    checkAuthMock.mockResolvedValue({ status: 'authenticated' });
    refreshAuthMock.mockResolvedValue(true);

    vi.mocked(useSession).mockReturnValue({
      data: { user: { id: 'user-1' }, expires: '' },
      status: 'authenticated',
      update: vi.fn(),
    });

    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'visible',
    });
  });

  test('does not subscribe to visibilitychange', () => {
    renderHook(() => useIdlingOrgSsoClientLifecycle());

    const visibilityCalls = addVisibilityListener.mock.calls.filter(
      ([eventName]) => eventName === 'visibilitychange'
    );
    expect(visibilityCalls).toHaveLength(0);
  });

  test('runs org checkAuth once per signed-in user id when status flickers', () => {
    const { rerender } = renderHook(() => useIdlingOrgSsoClientLifecycle());
    expect(checkAuthMock).toHaveBeenCalledTimes(1);

    vi.mocked(useSession).mockReturnValue({
      data: null,
      status: 'loading',
      update: vi.fn(),
    });
    rerender();

    vi.mocked(useSession).mockReturnValue({
      data: { user: { id: 'user-1' }, expires: '' },
      status: 'authenticated',
      update: vi.fn(),
    });
    rerender();

    expect(checkAuthMock).toHaveBeenCalledTimes(1);
  });
});