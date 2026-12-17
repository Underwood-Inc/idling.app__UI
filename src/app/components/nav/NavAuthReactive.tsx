'use client';

import type { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import { NAV_SELECTORS } from 'src/lib/test-selectors/components/nav.selectors';
import { AuthAvatar } from '../auth-avatar/AuthAvatar';
import { ClientSignOut } from '../auth-buttons/ClientAuthButtons';
import { InstantLink } from '../ui/InstantLink';
import { NavSignInLink } from './NavSignInLink';
import { NavUserProfile } from './NavUserProfile';
import {
  navClientSessionHasUser,
  resolveNavClientSession,
} from './resolveNavClientSession';

export interface NavAuthReactiveProps {
  /** From server `auth()` — matches first paint, avoids hydration mismatch. */
  readonly initialSession: Session | null;
}

/**
 * Client subscription layer only: server {@link NavAuth} still owns `auth()` for SSR.
 */
export function NavAuthReactive({ initialSession }: NavAuthReactiveProps) {
  const { data: session, status } = useSession();
  const effectiveSession = resolveNavClientSession({
    status,
    session,
    initialSession,
  });

  if (!navClientSessionHasUser({ session: effectiveSession })) {
    return (
      <div className="nav__auth-links">
        <NavSignInLink />
      </div>
    );
  }

  const user = effectiveSession!.user!;
  const profileUrl = user.id ? `/profile/${user.id}` : '/profile/unknown';

  return (
    <div className="nav__auth">
      <div className="nav__auth-links">
        <InstantLink href={profileUrl} data-testid={NAV_SELECTORS.PROFILE_LINK}>
          <div className="nav__user-profile">
            <NavUserProfile initialSession={initialSession} />
            <AuthAvatar size="sm" className="nav__user-avatar" />
          </div>
        </InstantLink>
      </div>

      <ClientSignOut data-testid={NAV_SELECTORS.SIGN_OUT_BUTTON} />
    </div>
  );
}