'use client';

import { resolveAuthApiPublicBaseUrl } from '@lib/auth-api/resolveAuthApiUpstreamUrl';
import {
  resolveSignInAuthNavigation,
  type SignInAuthNavigationMode,
} from '@lib/auth/resolveSignInAuthNavigation';
import { buildIdlingOtpLoginUiCopy } from '@lib/idling-sso/buildIdlingOtpLoginUiCopy';
import { endIdlingSsoLogoutSuppression } from '@lib/idling-sso/idlingSsoBootstrapSuppression';
import { OtpLogin } from '@strixun/otp-login/dist/react';
import type { LoginSuccessData } from '@strixun/otp-login/dist/react';
import '@strixun/otp-login/dist/react/otp-login.css';
import { refetchIdlingClientAuthSession } from '@lib/idling-sso/refetchIdlingClientAuthSession';
import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import { useAuthCopy } from '../auth/useAuthCopy';
import { useIdlingLocale } from '../locale/IdlingLocaleProvider';
import './AuthButtons.css';

export interface ClientIdlingSsoSignInProps {
  redirectTo?: string;
  compact?: boolean;
  embeddedInSignInPage?: boolean;
  navigationMode?: SignInAuthNavigationMode;
  onAuthenticated?: () => void;
}

export function ClientIdlingSsoSignIn({
  redirectTo,
  compact = false,
  embeddedInSignInPage = false,
  navigationMode = 'page',
  onAuthenticated,
}: ClientIdlingSsoSignInProps) {
  const router = useRouter();
  const { update: updateClientSession } = useSession();
  const { localeId } = useIdlingLocale();
  const auth = useAuthCopy();
  const otpUiCopy = useMemo(
    () => buildIdlingOtpLoginUiCopy(auth.signInPage),
    [auth.signInPage]
  );
  const [bridgeError, setBridgeError] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);

  const handleLoginSuccess = useCallback(
    async (data: LoginSuccessData) => {
      setBridgeError(null);
      setOtpError(null);
      try {
        const result = await signIn('idling-sso', {
          redirect: false,
          email: data.email,
          customerId: data.customerId,
        });

        if (result?.error) {
          setBridgeError(auth.signInPage.ssoBridgeFailed);
          return;
        }

        endIdlingSsoLogoutSuppression();
        await refetchIdlingClientAuthSession({ update: updateClientSession });

        const navigation = resolveSignInAuthNavigation({
          mode: navigationMode,
          redirectTo,
        });
        if (navigation.shouldNavigate && navigation.targetPath) {
          router.push(navigation.targetPath);
        }
        onAuthenticated?.();
      } catch {
        setBridgeError(auth.signInPage.ssoBridgeFailed);
      }
    },
    [
      auth.signInPage.ssoBridgeFailed,
      navigationMode,
      onAuthenticated,
      redirectTo,
      router,
      updateClientSession,
    ]
  );

  const handleLoginError = useCallback((error: string) => {
    setOtpError(error);
  }, []);

  const apiUrl = resolveAuthApiPublicBaseUrl();

  const rootClassName = [
    compact ? 'auth-button idling-sso-signin--compact' : 'idling-sso-signin',
    embeddedInSignInPage ? 'idling-sso-signin--page' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClassName}>
      {bridgeError ? (
        <p className="idling-sso-signin__error" role="alert">
          {bridgeError}
        </p>
      ) : null}
      {otpError ? (
        <p className="idling-sso-signin__error" role="alert">
          {otpError}
        </p>
      ) : null}
      <OtpLogin
        key={localeId}
        apiUrl={apiUrl}
        onSuccess={handleLoginSuccess}
        onError={handleLoginError}
        title={embeddedInSignInPage ? '' : auth.signInPage.otpTitle}
        subtitle={auth.signInPage.otpSubtitle}
        copy={otpUiCopy}
      />
    </div>
  );
}