'use client';

import type { SignInAuthNavigationMode } from '@lib/auth/resolveSignInAuthNavigation';
import { ClientIdlingSsoSignIn } from '../auth-buttons/ClientIdlingSsoSignIn';
import { useAuthCopy } from './useAuthCopy';
import '../../auth/signin/page.css';
import './SignInModalContent.css';

export interface SignInModalContentProps {
  onClose?: () => void;
  redirectTo?: string;
  navigationMode?: SignInAuthNavigationMode;
}

export function SignInModalContent({
  onClose,
  redirectTo,
  navigationMode = 'modal',
}: SignInModalContentProps) {
  const auth = useAuthCopy();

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
        <p className="signin__subtitle">{auth.signInPage.subtitleSso}</p>
      </header>
      <div className="signin__providers">
        <ClientIdlingSsoSignIn
          redirectTo={redirectTo}
          embeddedInSignInPage
          navigationMode={navigationMode}
          onAuthenticated={onClose}
        />
      </div>
    </article>
  );
}