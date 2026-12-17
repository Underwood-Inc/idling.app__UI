'use client';

import type { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import { useIdlingLocale } from '../locale/IdlingLocaleProvider';
import { UserDecorationWrapper } from '../decoration/UserDecorationWrapper';
import {
  navClientSessionHasUser,
  resolveNavClientSession,
} from './resolveNavClientSession';

export interface NavUserProfileProps {
  initialSession?: Session | null;
}

export function NavUserProfile({
  initialSession = null,
}: NavUserProfileProps) {
  const { ll } = useIdlingLocale();
  const { data: session, status } = useSession();
  const effectiveSession = resolveNavClientSession({
    status,
    session,
    initialSession,
  });

  if (
    status === 'loading' &&
    !navClientSessionHasUser({ session: effectiveSession })
  ) {
    return (
      <h3 className="header__user-name" style={{ opacity: 0.6 }}>
        {ll.common.actions.loading()}
      </h3>
    );
  }

  if (!navClientSessionHasUser({ session: effectiveSession })) {
    return null;
  }

  const user = effectiveSession!.user!;

  return (
    <h3 className="header__user-name">
      <UserDecorationWrapper userId={user.id}>
        {user.name}
      </UserDecorationWrapper>
    </h3>
  );
}