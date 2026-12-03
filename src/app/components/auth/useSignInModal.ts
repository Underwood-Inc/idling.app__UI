'use client';

import { useOverlay } from '@lib/context/OverlayContext';
import { useCallback } from 'react';
import { openSignInModalOverlay } from './openSignInModalOverlay';

export function useSignInModal() {
  const { openOverlay, closeOverlay } = useOverlay();

  return useCallback(
    (redirectTo?: string) => {
      openSignInModalOverlay({ openOverlay, closeOverlay, redirectTo });
    },
    [closeOverlay, openOverlay]
  );
}