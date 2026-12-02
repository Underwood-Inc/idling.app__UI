'use client';

import { SiteIcon } from '@molecules/lucide/SiteIcon';
import { NAV_PATHS } from '@lib/routes';
import { interpolateCatalogCopy } from '@molecules/i18n/interpolateCatalogCopy';
import { resolveAuthProviderLabel } from '@molecules/i18n/resolveAuthProviderLabel';
import { signOut } from 'next-auth/react';
import { performSecureLogout } from 'src/lib/security/secure-logout';
import { useAuthCopy } from '../../components/auth/useAuthCopy';
import { InstantLink } from '../../components/ui/InstantLink';

export interface OAuthAccountConflictHandlerProps {
  provider?: string;
}

export function OAuthAccountConflictHandler({
  provider,
}: OAuthAccountConflictHandlerProps) {
  const auth = useAuthCopy();
  const conflict = auth.oauthConflict;
  const providerLabel = resolveAuthProviderLabel(auth.signIn.providers, provider);
  const vars = { provider: providerLabel };

  const handleSignOutAndSignIn = async () => {
    try {
      await performSecureLogout({ level: 'comprehensive' });

      await signOut({
        callbackUrl: NAV_PATHS.SIGNIN,
        redirect: true,
      });
    } catch {
      window.location.href = NAV_PATHS.SIGNIN;
    }
  };

  return (
    <div className="signin__error signin__error--account-conflict">
      <SiteIcon id="link" className="signin__error-icon" sizeRem={2} />
      <h1 className="signin__error-title">{conflict.title}</h1>
      <div className="signin__error-message">
        <p>{interpolateCatalogCopy(conflict.messageAlreadyLinked, vars)}</p>
        <p>{conflict.messageUsuallyHappens}</p>
      </div>

      <div className="signin__error-solutions">
        <h2>{conflict.whatWouldYouLike}</h2>

        <div className="signin__error-solution-options">
          <div className="signin__error-solution-option">
            <h3>{conflict.option1Title}</h3>
            <p>{interpolateCatalogCopy(conflict.option1DescriptionSignin, vars)}</p>
            <button
              type="button"
              onClick={handleSignOutAndSignIn}
              className="signin__error-button signin__error-button--primary"
            >
              {conflict.option1ButtonSignin}
            </button>
          </div>

          <div className="signin__error-solution-option">
            <h3>{conflict.option2Title}</h3>
            <p>{interpolateCatalogCopy(conflict.option2Description, vars)}</p>
            <InstantLink
              href={`/auth/unlink-account?provider=${provider || 'oauth'}`}
              className="signin__error-button signin__error-button--secondary"
            >
              {conflict.option2Button}
            </InstantLink>
          </div>

          <div className="signin__error-solution-option">
            <h3>{conflict.option3Title}</h3>
            <p>{conflict.option3Description}</p>
            <InstantLink
              href="/support"
              className="signin__error-button signin__error-button--tertiary"
            >
              {conflict.option3Button}
            </InstantLink>
          </div>
        </div>
      </div>

      <div className="signin__error-actions">
        <InstantLink
          href={NAV_PATHS.ROOT}
          className="signin__error-button signin__error-button--secondary"
        >
          {conflict.goHome}
        </InstantLink>
      </div>
    </div>
  );
}