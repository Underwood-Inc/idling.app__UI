'use client';

import { SiteIcon } from '@molecules/lucide/SiteIcon';
import { NAV_PATHS } from '@lib/routes';
import { interpolateCatalogCopy } from '@molecules/i18n/interpolateCatalogCopy';
import { resolveAuthProviderLabel } from '@molecules/i18n/resolveAuthProviderLabel';
import type { ReactNode } from 'react';
import { useAuthCopy } from '../../components/auth/useAuthCopy';
import { InstantLink } from '../../components/ui/InstantLink';

export interface UnlinkAccountPageShellProps {
  provider: string;
  children: ReactNode;
}

const UNLINK_HOW_IT_WORKS_STEP_KEYS = ['0', '1', '2', '3'] as const;
const UNLINK_IMPORTANT_NOTE_KEYS = ['0', '1', '2', '3'] as const;

export function UnlinkAccountPageShell({
  provider,
  children,
}: UnlinkAccountPageShellProps) {
  const auth = useAuthCopy();
  const providerLabel = resolveAuthProviderLabel(auth.signIn.providers, provider);
  const vars = { provider: providerLabel };

  return (
    <div className="unlink-account__container">
      <div className="unlink-account__header">
        <div className="unlink-account__icon">
          <SiteIcon id="unlink" sizeRem={2.5} />
        </div>
        <h1 className="unlink-account__title">{auth.unlink.title}</h1>
        <p className="unlink-account__subtitle">{auth.unlink.subtitle}</p>
      </div>

      <div className="unlink-account__content">
        <div className="unlink-account__info">
          <h2>{auth.unlink.aboutTitle}</h2>
          <p>{auth.unlink.aboutBody}</p>

          <div className="unlink-account__steps">
            <h3>{auth.unlink.howItWorksTitle}</h3>
            <ol>
              {UNLINK_HOW_IT_WORKS_STEP_KEYS.map((key) => (
                <li key={key}>
                  {interpolateCatalogCopy(auth.unlink.howItWorksSteps[key], vars)}
                </li>
              ))}
            </ol>
          </div>

          <div className="unlink-account__warning">
            <h3 className="unlink-account__warning-title">
              <SiteIcon
                id="alertTriangle"
                className="unlink-account__warning-icon"
                sizeRem={1}
              />
              {auth.unlink.importantNotesTitle}
            </h3>
            <ul>
              {UNLINK_IMPORTANT_NOTE_KEYS.map((key) => (
                <li key={key}>{auth.unlink.importantNotes[key]}</li>
              ))}
            </ul>
          </div>
        </div>

        {children}
      </div>

      <div className="unlink-account__actions">
        <InstantLink
          href={NAV_PATHS.ROOT}
          className="unlink-account__button unlink-account__button--secondary"
        >
          {auth.unlink.cancel}
        </InstantLink>
        <InstantLink
          href="/support"
          className="unlink-account__button unlink-account__button--tertiary"
        >
          {auth.unlink.needHelp}
        </InstantLink>
      </div>
    </div>
  );
}