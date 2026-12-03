import type { OverlayConfig } from '@lib/context/OverlayContext';
import { SIGN_IN_MODAL_OVERLAY_ID } from '@molecules/auth/signInModalOverlay';
import { SignInModalContent } from './SignInModalContent';

export interface OpenSignInModalOverlayArgs {
  openOverlay: (config: OverlayConfig) => void;
  closeOverlay: (id: string) => void;
  redirectTo?: string;
}

export function openSignInModalOverlay({
  openOverlay,
  closeOverlay,
  redirectTo,
}: OpenSignInModalOverlayArgs): void {
  openOverlay({
    id: SIGN_IN_MODAL_OVERLAY_ID,
    type: 'modal',
    component: SignInModalContent,
    props: {
      className: 'sign-in-modal__shell',
      redirectTo,
      navigationMode: 'modal',
      onClose: () => closeOverlay(SIGN_IN_MODAL_OVERLAY_ID),
    },
  });
}