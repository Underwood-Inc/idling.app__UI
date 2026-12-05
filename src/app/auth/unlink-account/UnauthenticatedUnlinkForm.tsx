'use client';

import { resolveUnlinkRevocationCopy } from '@lib/auth/resolveUnlinkRevocationCopy';
import { SiteIcon } from '@molecules/lucide/SiteIcon';
import { interpolateCatalogCopy } from '@molecules/i18n/interpolateCatalogCopy';
import { resolveAuthProviderLabel } from '@molecules/i18n/resolveAuthProviderLabel';
import { signIn } from 'next-auth/react';
import { useMemo, useState } from 'react';
import { AUTH_UNLINK_REVOCATION_STEP_KEYS } from '$i18n-source/auth.en';
import { useAuthCopy } from '../../components/auth/useAuthCopy';
import { InstantLink } from '../../components/ui/InstantLink';
import './UnlinkAccountForm.css';

export interface UnauthenticatedUnlinkFormProps {
  provider: string;
  redirectTo: string;
}

export function UnauthenticatedUnlinkForm({
  provider,
  redirectTo,
}: UnauthenticatedUnlinkFormProps) {
  const auth = useAuthCopy();
  const form = auth.unlink.form;
  const providerLabel = resolveAuthProviderLabel(auth.signIn.providers, provider);
  const vars = useMemo(() => ({ provider: providerLabel }), [providerLabel]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<'initial' | 'instructions'>('initial');

  const instructions = useMemo(
    () => resolveUnlinkRevocationCopy(auth.unlink.revocation, provider),
    [auth.unlink.revocation, provider]
  );

  const handleShowInstructions = () => {
    setStep('instructions');
  };

  const handleSignInWithProvider = async () => {
    setIsLoading(true);
    try {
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
          <p>{interpolateCatalogCopy(form.instructionsIntroUnauthenticated, vars)}</p>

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
            onClick={() => setStep('initial')}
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
              ? form.redirecting
              : interpolateCatalogCopy(form.signInWithProvider, vars)}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="unlink-account-form">
      <div className="unlink-account-form__section">
        <h3>{form.currentSituationTitle}</h3>
        <p>{interpolateCatalogCopy(form.unauthenticatedTryingSignIn, vars)}</p>
        <p>{interpolateCatalogCopy(form.unauthenticatedRevokeFirst, vars)}</p>
      </div>

      {error ? (
        <div className="unlink-account-form__error">
          <p>
            <SiteIcon id="circleX" sizeRem={0.875} />
            {error}
          </p>
        </div>
      ) : null}

      <div className="unlink-account-form__actions">
        <div className="unlink-account-form__action-group">
          <h4>{interpolateCatalogCopy(form.unauthenticatedStep1Title, vars)}</h4>
          <p>{interpolateCatalogCopy(form.unauthenticatedStep1Body, vars)}</p>
          <button
            type="button"
            onClick={handleShowInstructions}
            className="unlink-account-form__button unlink-account-form__button--primary"
            disabled={isLoading}
          >
            {interpolateCatalogCopy(form.showProviderInstructions, vars)}
          </button>
        </div>

        <div className="unlink-account-form__action-group">
          <h4>{interpolateCatalogCopy(form.unauthenticatedStep2Title, vars)}</h4>
          <p>{interpolateCatalogCopy(form.unauthenticatedStep2Body, vars)}</p>
          <button
            type="button"
            onClick={handleSignInWithProvider}
            className="unlink-account-form__button unlink-account-form__button--secondary"
            disabled={isLoading}
          >
            {isLoading
              ? form.redirecting
              : interpolateCatalogCopy(form.signInWithProvider, vars)}
          </button>
        </div>
      </div>

      <div className="unlink-account-form__help">
        <h4>{form.needHelpTitle}</h4>
        <p>{interpolateCatalogCopy(form.unauthenticatedNeedHelpBody, vars)}</p>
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