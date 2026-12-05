'use client';

import { OCE } from '@lib/oce';
import { resolveUnlinkRevocationCopy } from '@lib/auth/resolveUnlinkRevocationCopy';
import { SiteIcon } from '@molecules/lucide/SiteIcon';
import { NAV_PATHS } from '@lib/routes';
import { interpolateCatalogCopy } from '@molecules/i18n/interpolateCatalogCopy';
import { resolveAuthProviderLabel } from '@molecules/i18n/resolveAuthProviderLabel';
import { signIn, signOut } from 'next-auth/react';
import { useMemo, useState } from 'react';
import { performSecureLogout } from 'src/lib/security/secure-logout';
import { AUTH_UNLINK_REVOCATION_STEP_KEYS } from '$i18n-source/auth.en';
import { useAuthCopy } from '../../components/auth/useAuthCopy';
import { InstantLink } from '../../components/ui/InstantLink';
import './UnlinkAccountForm.css';

export interface UnlinkAccountFormProps {
  provider: string;
  redirectTo: string;
  currentUserEmail: string | null;
}

export function UnlinkAccountForm({
  provider,
  redirectTo,
  currentUserEmail,
}: UnlinkAccountFormProps) {
  const auth = useAuthCopy();
  const form = auth.unlink.form;
  const providerLabel = resolveAuthProviderLabel(auth.signIn.providers, provider);
  const vars = useMemo(() => ({ provider: providerLabel }), [providerLabel]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [step, setStep] = useState<'initial' | 'unlinked' | 'instructions'>(
    'initial'
  );
  const instructions = useMemo(
    () => resolveUnlinkRevocationCopy(auth.unlink.revocation, provider),
    [auth.unlink.revocation, provider]
  );

  const handleUnlinkAccount = async () => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await OCE.fetch('/api/auth/unlink-account', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          provider,
          currentUserEmail,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || form.failedUnlinkAccount);
      }

      const result = await response.json();

      if (result.success) {
        setSuccess(interpolateCatalogCopy(form.unlinkSuccess, vars));
        setStep('unlinked');
      } else {
        throw new Error(result.error || form.failedUnlinkAccount);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : form.unexpectedError);
    } finally {
      setIsLoading(false);
    }
  };

  const handleShowInstructions = () => {
    setStep('instructions');
  };

  const handleSignInWithProvider = async () => {
    setIsLoading(true);
    try {
      await performSecureLogout({ level: 'comprehensive' });
      await signOut({ redirect: false });

      await signIn(provider, {
        callbackUrl: redirectTo,
        redirect: true,
      });
    } catch {
      setError(form.failedRedirectSignIn);
      setIsLoading(false);
    }
  };

  if (step === 'instructions') {
    return (
      <div className="unlink-account-form">
        <div className="unlink-account-form__section">
          <h3>{instructions.title}</h3>
          <p>{interpolateCatalogCopy(form.instructionsIntroAuthenticated, vars)}</p>

          <div className="unlink-account-form__instructions">
            <ol>
              {AUTH_UNLINK_REVOCATION_STEP_KEYS.map((key) => (
                <li key={key}>{instructions.steps[key]}</li>
              ))}
            </ol>
          </div>

          {instructions.link ? (
            <div className="unlink-account-form__provider-link">
              <a
                href={instructions.link}
                target="_blank"
                rel="noopener noreferrer"
                className="unlink-account-form__button unlink-account-form__button--primary"
              >
                {interpolateCatalogCopy(form.openProviderSettings, vars)}
              </a>
            </div>
          ) : null}
        </div>

        <div className="unlink-account-form__actions">
          <button
            type="button"
            onClick={() => setStep('unlinked')}
            className="unlink-account-form__button unlink-account-form__button--secondary"
          >
            {form.backToPreviousStep}
          </button>
          <button
            type="button"
            onClick={handleSignInWithProvider}
            className="unlink-account-form__button unlink-account-form__button--primary"
            disabled={isLoading}
          >
            {isLoading
              ? form.signingOut
              : interpolateCatalogCopy(form.signOutAndSignInWithProvider, vars)}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="unlink-account-form">
      <div className="unlink-account-form__section">
        <h3>{form.currentSituationTitle}</h3>
        <p>
          {form.signedInAsPrefix} <strong>{currentUserEmail}</strong>
        </p>
        <p>{interpolateCatalogCopy(form.providerLinkedElsewhere, vars)}</p>
      </div>

      {error ? (
        <div className="unlink-account-form__error">
          <p>
            <SiteIcon id="circleX" sizeRem={0.875} />
            {error}
          </p>
        </div>
      ) : null}

      {success ? (
        <div className="unlink-account-form__success">
          <p>
            <SiteIcon id="check" sizeRem={0.875} />
            {success}
          </p>
          <div className="unlink-account-form__success-actions">
            <button
              type="button"
              onClick={handleShowInstructions}
              className="unlink-account-form__button unlink-account-form__button--primary"
            >
              {form.nextRevokeProviderAccess}
            </button>
            <InstantLink
              href={NAV_PATHS.ROOT}
              className="unlink-account-form__button unlink-account-form__button--secondary"
            >
              {auth.oauthConflict.goHome}
            </InstantLink>
          </div>
        </div>
      ) : null}

      {step === 'initial' ? (
        <div className="unlink-account-form__actions">
          <div className="unlink-account-form__action-group">
            <h4>{form.step1Title}</h4>
            <p>{interpolateCatalogCopy(form.step1Body, vars)}</p>
            <button
              type="button"
              onClick={handleUnlinkAccount}
              className="unlink-account-form__button unlink-account-form__button--primary"
              disabled={isLoading}
            >
              {isLoading
                ? form.unlinking
                : interpolateCatalogCopy(form.unlinkProviderAccount, vars)}
            </button>
          </div>

          <div className="unlink-account-form__action-group">
            <h4>{interpolateCatalogCopy(form.step2Title, vars)}</h4>
            <p>{interpolateCatalogCopy(form.step2Body, vars)}</p>
            <button
              type="button"
              onClick={handleShowInstructions}
              className="unlink-account-form__button unlink-account-form__button--secondary"
              disabled={isLoading}
            >
              {interpolateCatalogCopy(form.showProviderInstructions, vars)}
            </button>
          </div>
        </div>
      ) : null}

      <div className="unlink-account-form__help">
        <h4>{form.needHelpTitle}</h4>
        <p>{form.needHelpBody}</p>
        <InstantLink
          href="/support"
          className="unlink-account-form__button unlink-account-form__button--tertiary"
        >
          {form.contactSupport}
        </InstantLink>
      </div>
    </div>
  );
}