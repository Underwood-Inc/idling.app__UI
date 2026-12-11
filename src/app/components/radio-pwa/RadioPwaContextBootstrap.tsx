'use client';

import { applyRadioPwaClientSession } from '@lib/radio-pwa/radioPwaClientSession';
import { usePathname } from 'next/navigation';
import { useLayoutEffect } from 'react';

/** PWA cookie, DOM tags, and start-URL enforcement before interactive chrome mounts. */
export function RadioPwaContextBootstrap() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    applyRadioPwaClientSession(pathname);
  }, [pathname]);

  return null;
}