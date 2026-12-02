'use client';

import { NAV_PATHS } from '@lib/routes';
import { SiteIcon } from '@molecules/lucide/SiteIcon';
import { interpolateCatalogCopy } from '@molecules/i18n/interpolateCatalogCopy';
import { resolveAuthProviderLabel } from '@molecules/i18n/resolveAuthProviderLabel';
import { useAuthCopy } from '../../components/auth/useAuthCopy';
import { InstantLink } from '../../components/ui/InstantLink';
import { AutoRedirect } from './AutoRedirect';

export interface AuthCallbackSearchParams {
  redirect?: string;
  error?: string;
  provider?: string;
  state?: string;
}

export interface AuthCallbackContentProps {
  searchParams: AuthCallbackSearchParams;
}

function CallbackOAuthConflict({ provider }: { provider?: string }) {
  const auth = useAuthCopy();
  const conflict = auth.oauthConflict;
  const cb = auth.callback.oauthConflict;
  const providerLabel = resolveAuthProviderLabel(auth.signIn.providers, provider);
  const vars = { provider: providerLabel };

  return (
    <div className="callback__error callback__error--account-conflict">
      <div className="callback__icon callback__icon--error">
        <SiteIcon id="link" sizeRem={2.5} />
      </div>
      <h2 className="callback__title">{auth.callback.accountAlreadyLinkedTitle}</h2>
      <div className="callback__message">
        <p>{interpolateCatalogCopy(conflict.messageAlreadyLinked, vars)}</p>
        <p>{conflict.messageUsuallyHappens}</p>
      </div>

      <div className="callback__solutions">
        <h3>{conflict.whatWouldYouLike}</h3>

        <div className="callback__solution-options">
          <div className="callback__solution-option">
            <h4>{cb.option1Title}</h4>
            <p>{cb.option1Description}</p>
            <InstantLink
              href={NAV_PATHS.SIGNIN}
              className="callback__button callback__button--primary"
            >
              {cb.option1Button}
            </InstantLink>
          </div>

          <div className="callback__solution-option">
            <h4>{conflict.option2Title}</h4>
            <p>{interpolateCatalogCopy(conflict.option2Description, vars)}</p>
            <InstantLink
              href={`/auth/unlink-account?provider=${provider || 'oauth'}`}
              className="callback__button callback__button--secondary"
            >
              {conflict.option2Button}
            </InstantLink>
          </div>

          <div className="callback__solution-option">
            <h4>{conflict.option3Title}</h4>
            <p>{conflict.option3Description}</p>
            <InstantLink
              href="/support"
              className="callback__button callback__button--tertiary"
            >
              {conflict.option3Button}
            </InstantLink>
          </div>
        </div>
      </div>

      <div className="callback__actions">
        <InstantLink
          href={NAV_PATHS.ROOT}
          className="callback__button callback__button--secondary"
        >
          {conflict.goHome}
        </InstantLink>
      </div>
    </div>
  );
}

export function AuthCallbackContent({ searchParams }: AuthCallbackContentProps) {
  const auth = useAuthCopy();
  const { redirect: redirectTo, error, provider } = searchParams;
  const providerLabel = resolveAuthProviderLabel(auth.signIn.providers, provider);
  const vars = { provider: providerLabel };

  if (error) {
    if (error === 'OAuthAccountNotLinked') {
      return <CallbackOAuthConflict provider={provider} />;
    }

    const errorMessage =
      auth.callback.errors[error as keyof typeof auth.callback.errors] ??
      auth.callback.errors.unexpected;

    return (
      <div className="callback__error">
        <div className="callback__icon callback__icon--error">
          <SiteIcon id="alertTriangle" sizeRem={2.5} />
        </div>
        <h2 className="callback__title">{auth.callback.authErrorTitle}</h2>
        <p className="callback__message">{errorMessage}</p>
        <div className="callback__actions">
          <InstantLink
            href={NAV_PATHS.SIGNIN}
            className="callback__button callback__button--primary"
          >
            {auth.callback.tryAgain}
          </InstantLink>
          <InstantLink
            href={NAV_PATHS.ROOT}
            className="callback__button callback__button--secondary"
          >
            {auth.callback.goHome}
          </InstantLink>
        </div>
      </div>
    );
  }

  return (
    <>
      <AutoRedirect redirectTo={redirectTo || NAV_PATHS.ROOT} />
      <div className="callback__success">
        <div className="callback__icon callback__icon--success">
          <div className="callback__spinner" />
        </div>
        <h2 className="callback__title">
          {provider
            ? interpolateCatalogCopy(
                auth.callback.completingSignInWithNamedProvider,
                vars
              )
            : auth.callback.completingSignIn}
        </h2>
        <p className="callback__message">{auth.callback.waitMessage}</p>
        <div className="callback__progress">
          <div className="callback__progress-bar">
            <div className="callback__progress-fill" />
          </div>
          <span className="callback__progress-text">
            {auth.callback.redirectingShortly}
          </span>
        </div>
      </div>
    </>
  );
}