'use client';

import { useSession } from 'next-auth/react';
import { NAV_SELECTORS } from 'src/lib/test-selectors/components/nav.selectors';
import { ClientSignOut } from '../auth-buttons/ClientAuthButtons';
import { InstantLink } from '../ui/InstantLink';
import { NavSignInLink } from './NavSignInLink';
import { NavUserProfile } from './NavUserProfile';
import {
  navClientSessionHasUser,
  resolveNavClientSession,
} from './resolveNavClientSession';

interface MobileNavAuthProps {
  onClose?: () => void;
}

export function MobileNavAuth({ onClose }: MobileNavAuthProps) {
  const { data: session, status } = useSession();
  const effectiveSession = resolveNavClientSession({
    status,
    session,
    initialSession: null,
  });

  if (!navClientSessionHasUser({ session: effectiveSession })) {
    return (
      <div className="nav__auth-links">
        <NavSignInLink onClick={onClose} />
      </div>
    );
  }

  const user = effectiveSession!.user!;
  const profileUrl = user.id ? `/profile/${user.id}` : '/profile/unknown';

  return (
    <div className="nav__auth">
      <div className="nav__auth-links">
        <InstantLink
          href={profileUrl}
          data-testid={NAV_SELECTORS.PROFILE_LINK}
          onClick={onClose}
        >
          <div className="nav__user-profile">
            <NavUserProfile />
          </div>
        </InstantLink>
      </div>

      <ClientSignOut data-testid={NAV_SELECTORS.SIGN_OUT_BUTTON} />
    </div>
  );
}
