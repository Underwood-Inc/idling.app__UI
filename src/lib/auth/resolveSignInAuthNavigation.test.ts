import { describe, expect, test } from 'vitest';
import { NAV_PATHS } from '@lib/routes';
import { resolveSignInAuthNavigation } from './resolveSignInAuthNavigation';

describe('resolveSignInAuthNavigation', () => {
  /**
   * @description In-modal sign-in should refresh the session without route navigation (radio PWA).
   */
  test('[FR-AUTH-002] modal mode stays on current route and refreshes session', () => {
    const result = resolveSignInAuthNavigation({
      mode: 'modal',
      redirectTo: '/game',
    });

    expect(result).toEqual({
      shouldNavigate: false,
      targetPath: null,
      shouldRefreshSession: true,
    });
  });

  /**
   * @description Full-page /auth/signin and OAuth redirects keep explicit navigation.
   */
  test('[FR-AUTH-002] page mode navigates to redirect or home', () => {
    expect(
      resolveSignInAuthNavigation({ mode: 'page', redirectTo: '/coins' })
    ).toEqual({
      shouldNavigate: true,
      targetPath: '/coins',
      shouldRefreshSession: true,
    });

    expect(resolveSignInAuthNavigation({ mode: 'page' })).toEqual({
      shouldNavigate: true,
      targetPath: NAV_PATHS.ROOT,
      shouldRefreshSession: true,
    });
  });
});