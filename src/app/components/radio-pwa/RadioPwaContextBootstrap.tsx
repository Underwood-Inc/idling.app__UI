'use client';

import { applyRadioPwaClientSession } from '@lib/radio-pwa/radioPwaClientSession';
import { useLayoutEffect } from 'react';

/** PWA cookie and DOM tags before interactive chrome mounts. */
export function RadioPwaContextBootstrap() {
  useLayoutEffect(() => {
    applyRadioPwaClientSession();
  }, []);

  return null;
}