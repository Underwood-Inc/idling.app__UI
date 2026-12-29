/** Guest sign-in OTP modal interval (3 minutes 33 seconds). */
export const UNAUTHENTICATED_SIGN_IN_MODAL_INTERVAL_MS = (3 * 60 + 33) * 1000;

export type UnauthenticatedSignInSessionStatus =
  | 'loading'
  | 'authenticated'
  | 'unauthenticated';

export interface ShouldOpenUnauthenticatedSignInModalInput {
  sessionStatus: UnauthenticatedSignInSessionStatus;
  isSignInModalOpen: boolean;
  pathname: string | null;
}

export function shouldOpenUnauthenticatedSignInModal(
  input: ShouldOpenUnauthenticatedSignInModalInput
): boolean {
  if (input.sessionStatus !== 'unauthenticated') {
    return false;
  }

  if (input.isSignInModalOpen) {
    return false;
  }

  if (input.pathname?.startsWith('/auth/signin')) {
    return false;
  }

  return true;
}

export interface ResolvedSignInSessionAfterRefreshInput {
  hasSignedInUser: boolean;
  isSignInModalOpen: boolean;
  pathname: string | null;
}

export function shouldOpenUnauthenticatedSignInModalAfterSessionRefresh(
  input: ResolvedSignInSessionAfterRefreshInput
): boolean {
  if (input.hasSignedInUser) {
    return false;
  }

  return shouldOpenUnauthenticatedSignInModal({
    sessionStatus: 'unauthenticated',
    isSignInModalOpen: input.isSignInModalOpen,
    pathname: input.pathname,
  });
}