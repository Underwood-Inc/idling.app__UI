'use client';

import { AUTH_EN } from '$i18n-source/auth.en';
import { resolveCatalogFromLl } from '@molecules/i18n/resolveEnCatalog';
import { useMemo } from 'react';
import { ClientIdlingSsoSignIn } from '../../components/auth-buttons/ClientIdlingSsoSignIn';
import { useIdlingLocale } from '../../components/locale/IdlingLocaleProvider';

export interface SignInPageClientProps {
  redirectTo: string;
}

export function SignInPageClient({ redirectTo }: SignInPageClientProps) {
  const { ll, localeId } = useIdlingLocale();
  const auth = useMemo(
    () => resolveCatalogFromLl(AUTH_EN, ll.auth as Record<string, unknown>),
    [ll, localeId]
  );

  return (
    <article className="signin__container">
      <div className="signin__header">
        <h1 className="signin__title">{auth.signInPage.headline}</h1>
        <p className="signin__subtitle">{auth.signInPage.subtitleSso}</p>
      </div>
      <div className="signin__providers">
        <ClientIdlingSsoSignIn
          redirectTo={redirectTo}
          embeddedInSignInPage
          navigationMode="page"
        />
      </div>
    </article>
  );
}