import { describe, expect, test, vi, beforeEach, afterEach } from 'vitest';
import { IDLING_RADIO_PWA_START_PATH } from './constants';
import { shouldBootRedirectStandaloneOffStart } from './standaloneBootScript';

const isStandalonePwaMock = vi.fn(() => false);

vi.mock('./isStandalonePwa', () => ({
  isStandalonePwa: () => isStandalonePwaMock(),
}));

describe('radio PWA shell navigation parity', () => {
  beforeEach(() => {
    isStandalonePwaMock.mockReturnValue(false);
    vi.stubGlobal('location', {
      pathname: '/auth/signin',
      search: '',
      hash: '',
      replace: vi.fn(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('when standalone is on the auth sign-in path, client session redirect does not run', async () => {
    isStandalonePwaMock.mockReturnValue(true);
    const { redirectRadioPwaToStartIfNeeded } = await import('./radioPwaClientSession');

    expect(redirectRadioPwaToStartIfNeeded('/auth/signin')).toBe(false);
    expect(window.location.replace).not.toHaveBeenCalled();
  });

  test('when standalone opens marketing home, client session redirects to radio start', async () => {
    isStandalonePwaMock.mockReturnValue(true);
    const { redirectRadioPwaToStartIfNeeded } = await import('./radioPwaClientSession');

    Object.defineProperty(window, 'location', {
      value: {
        pathname: '/portfolio',
        search: '?a=1',
        hash: '#x',
        replace: vi.fn(),
      },
      writable: true,
    });

    expect(redirectRadioPwaToStartIfNeeded('/portfolio')).toBe(true);
    expect(window.location.replace).toHaveBeenCalledWith(
      `${IDLING_RADIO_PWA_START_PATH}?a=1#x`
    );
  });

  test('boot script guard matches auth allowance and start path trailing slash', () => {
    expect(shouldBootRedirectStandaloneOffStart('/auth/signin')).toBe(false);
    expect(shouldBootRedirectStandaloneOffStart('/auth/callback')).toBe(false);
    expect(shouldBootRedirectStandaloneOffStart(IDLING_RADIO_PWA_START_PATH)).toBe(
      false
    );
    expect(
      shouldBootRedirectStandaloneOffStart(`${IDLING_RADIO_PWA_START_PATH}/`)
    ).toBe(false);
    expect(shouldBootRedirectStandaloneOffStart('/')).toBe(true);
  });
});