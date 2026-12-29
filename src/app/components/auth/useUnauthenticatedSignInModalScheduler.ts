'use client';

import {
  shouldOpenUnauthenticatedSignInModalAfterSessionRefresh,
  UNAUTHENTICATED_SIGN_IN_MODAL_INTERVAL_MS,
} from '@lib/auth/unauthenticatedSignInModalSchedule';
import { useOverlay } from '@lib/context/OverlayContext';
import { SIGN_IN_MODAL_OVERLAY_ID } from '@molecules/auth/signInModalOverlay';
import type { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { useSignInModal } from './useSignInModal';

function sessionHasSignedInUser(session: Session | null | undefined): boolean {
  const rawId = session?.user?.id;
  if (rawId == null) {
    return false;
  }

  return String(rawId).trim().length > 0;
}

/** Periodically re-check auth and surface the OTP sign-in modal for guests. */
export function useUnauthenticatedSignInModalScheduler(): void {
  const { update } = useSession();
  const pathname = usePathname();
  const { isOverlayOpen } = useOverlay();
  const openSignInModal = useSignInModal();
  const tickInFlightRef = useRef(false);

  useEffect(() => {
    const runScheduledCheck = async () => {
      if (tickInFlightRef.current) {
        return;
      }

      tickInFlightRef.current = true;
      try {
        const session = await update();
        const isSignInModalOpen = isOverlayOpen(SIGN_IN_MODAL_OVERLAY_ID);
        const shouldOpen = shouldOpenUnauthenticatedSignInModalAfterSessionRefresh({
          hasSignedInUser: sessionHasSignedInUser(session),
          isSignInModalOpen,
          pathname,
        });

        if (shouldOpen) {
          openSignInModal();
        }
      } finally {
        tickInFlightRef.current = false;
      }
    };

    const timerId = window.setInterval(() => {
      void runScheduledCheck();
    }, UNAUTHENTICATED_SIGN_IN_MODAL_INTERVAL_MS);

    return () => {
      window.clearInterval(timerId);
    };
  }, [isOverlayOpen, openSignInModal, pathname, update]);
}