'use client';

import { isIdlingSsoClientEnabled } from '@lib/idling-sso/isIdlingSsoClientEnabled';
import type { SignInAuthNavigationMode } from '@lib/auth/resolveSignInAuthNavigation';
import { ClientSignIn } from '../auth-buttons/ClientAuthButtons';
import { ClientIdlingSsoSignIn } from '../auth-buttons/ClientIdlingSsoSignIn';
import type { SignInProviders } from '../auth-buttons/types';
import { useAuthCopy } from './useAuthCopy';
import '../../auth/signin/page.css';
import './SignInModalContent.css';

export interface SignInModalContentProps {
  onClose?: () => void;
  redirectTo?: string;
  navigationMode?: SignInAuthNavigationMode;
  providers?: SignInProviders[];
}

const DEFAULT_SIGN_IN_MODAL_PROVIDERS: SignInProviders[] = ['google', 'twitch'];

export function SignInModalContent({
  onClose,
  redirectTo,
  navigationMode = 'modal',
  providers = DEFAULT_SIGN_IN_MODAL_PROVIDERS,
}: SignInModalContentProps) {
  const auth = useAuthCopy();
  const useIdlingSso = isIdlingSsoClientEnabled();

  return (
    <article
      className="signin__container sign-in-modal"
      data-testid="sign-in-modal"
      aria-labelledby="sign-in-modal-title"
    >
      <button
        type="button"
        className="sign-in-modal__close no-glass"
        onClick={onClose}
        aria-label={auth.signInPage.closeModalAria}
      >
        ×
      </button>
      <header className="signin__header">
        <h1 id="sign-in-modal-title" className="signin__title">
          {auth.signInPage.headline}
        </h1>
        <p className="signin__subtitle">
          {useIdlingSso ? auth.signInPage.subtitleSso : auth.signInPage.subtitle}
        </p>
      </header>
      <div className="signin__providers">
        {useIdlingSso ? (
          <ClientIdlingSsoSignIn
            redirectTo={redirectTo}
            embeddedInSignInPage
            navigationMode={navigationMode}
            onAuthenticated={onClose}
          />
        ) : (
          providers.map((provider) => (
            <ClientSignIn key={provider} provider={provider} redirectTo={redirectTo} />
          ))
        )}
      </div>
    </article>
  );
}