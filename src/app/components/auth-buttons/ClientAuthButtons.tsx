'use client';

import { AUTH_EN } from '$i18n-source/auth.en';
import { resolveCatalogFromLl } from '@molecules/i18n/resolveEnCatalog';
import { useIdlingLocale } from '../locale/IdlingLocaleProvider';
import { NAV_PATHS } from '@lib/routes';
import { useSecureLogout } from '@lib/security/useSecureLogout';
import { AUTH_BUTTON_SELECTORS } from '@lib/test-selectors/components/auth-buttons.selectors';
import { signOut } from 'next-auth/react';
import './AuthButtons.css';

export function ClientSignOut({
  'data-testid': dataTestId
}: {
  'data-testid'?: string;
}) {
  const { ll } = useIdlingLocale();
  const auth = resolveCatalogFromLl(AUTH_EN, ll.auth as Record<string, unknown>);
  const { secureLogout, isLoggingOut } = useSecureLogout();

  const handleSignOut = async () => {
    if (isLoggingOut) {
      return;
    }
    // SECURITY CRITICAL: Use secure logout to clear ALL cache and storage
    // This prevents cache-based permission leakage to subsequent users
    try {
      // eslint-disable-next-line no-console -- Security audit logging
      console.log(
        '🔒 SECURITY: Performing secure logout with comprehensive cache clearing...'
      );

      // Clear route-scoped filters first
      try {
        const { clearAllRouteFilters } = await import('src/lib/state/atoms');
        clearAllRouteFilters();
      } catch (error) {
        console.warn('Failed to clear route filters on signout:', error);
      }

      // Perform secure logout with comprehensive cache clearing
      await secureLogout({
        level: 'comprehensive'
      });

      // eslint-disable-next-line no-console -- Security audit logging
      console.log('✅ SECURITY: Secure logout completed successfully');
    } catch (error) {
      console.error(
        '❌ SECURITY: Secure logout failed, falling back to basic logout:',
        error
      );

      // Fallback to basic NextAuth logout if secure logout fails
      await signOut({
        callbackUrl: NAV_PATHS.ROOT,
        redirect: false,
      });
    }
  };

  const signOutLabel = isLoggingOut
    ? auth.signIn.signOutInProgress
    : auth.signIn.signOut;

  return (
    <button
      style={{
        background: 'none',
        border: 'none',
        padding: 0,
        font: 'inherit',
        cursor: isLoggingOut ? 'not-allowed' : 'pointer',
        color: 'inherit',
        opacity: isLoggingOut ? 0.6 : 1
      }}
      type="button"
      onClick={handleSignOut}
      disabled={isLoggingOut}
      className="auth-button"
      data-testid={dataTestId || AUTH_BUTTON_SELECTORS.SIGN_OUT}
    >
      {signOutLabel}
    </button>
  );
}