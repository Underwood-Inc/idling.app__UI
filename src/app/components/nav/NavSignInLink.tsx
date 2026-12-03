'use client';

import { NAV_PATHS } from '@lib/routes';
import { NAV_SELECTORS } from 'src/lib/test-selectors/components/nav.selectors';
import type { MouseEvent } from 'react';
import { useSignInModal } from '../auth/useSignInModal';
import { InstantLink } from '../ui/InstantLink';
import { useIdlingLocale } from '../locale/IdlingLocaleProvider';

export interface NavSignInLinkProps {
  onClick?: () => void;
}

export function NavSignInLink({ onClick }: NavSignInLinkProps) {
  const { ll } = useIdlingLocale();
  const openSignInModal = useSignInModal();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      onClick?.();
      return;
    }
    event.preventDefault();
    openSignInModal();
    onClick?.();
  };

  return (
    <InstantLink
      href={NAV_PATHS.SIGNIN}
      data-testid={NAV_SELECTORS.SIGN_IN_LINK}
      onClick={handleClick}
    >
      {ll.auth.signInNav()}
    </InstantLink>
  );
}