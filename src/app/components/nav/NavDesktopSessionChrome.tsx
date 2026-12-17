'use client';

import type { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import { Navbar } from '../navbar/Navbar';
import { LocalizedUserSearch } from './LocalizedUserSearch';
import { NavAuthReactive } from './NavAuthReactive';
import {
  navClientSessionHasUser,
  resolveNavClientSession,
} from './resolveNavClientSession';

export interface NavDesktopSessionChromeProps {
  readonly initialSession: Session | null;
}

export function NavDesktopSessionChrome({
  initialSession,
}: NavDesktopSessionChromeProps) {
  const { data: session, status } = useSession();
  const effectiveSession = resolveNavClientSession({
    status,
    session,
    initialSession,
  });
  const showSearch = navClientSessionHasUser({ session: effectiveSession });

  return (
    <>
      {showSearch ? (
        <Navbar.Item className="nav__search">
          <LocalizedUserSearch />
        </Navbar.Item>
      ) : null}
      <Navbar.Item className="nav__auth">
        <NavAuthReactive initialSession={initialSession} />
      </Navbar.Item>
    </>
  );
}