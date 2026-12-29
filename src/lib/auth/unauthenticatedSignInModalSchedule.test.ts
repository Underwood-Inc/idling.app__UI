import {
  shouldOpenUnauthenticatedSignInModal,
  shouldOpenUnauthenticatedSignInModalAfterSessionRefresh,
  UNAUTHENTICATED_SIGN_IN_MODAL_INTERVAL_MS,
} from './unauthenticatedSignInModalSchedule';

describe('UNAUTHENTICATED_SIGN_IN_MODAL_INTERVAL_MS', () => {
  test('when the guest prompt runs on a schedule, the interval is three minutes and thirty-three seconds', () => {
    expect(UNAUTHENTICATED_SIGN_IN_MODAL_INTERVAL_MS).toBe(213_000);
  });
});

describe('shouldOpenUnauthenticatedSignInModal', () => {
  test('when the visitor is signed out and the modal is closed, the OTP sign-in modal may open', () => {
    expect(
      shouldOpenUnauthenticatedSignInModal({
        sessionStatus: 'unauthenticated',
        isSignInModalOpen: false,
        pathname: '/',
      })
    ).toBe(true);
  });

  test('when session status is still loading, the modal must not open yet', () => {
    expect(
      shouldOpenUnauthenticatedSignInModal({
        sessionStatus: 'loading',
        isSignInModalOpen: false,
        pathname: '/',
      })
    ).toBe(false);
  });

  test('when the sign-in modal is already open, a duplicate prompt is not shown', () => {
    expect(
      shouldOpenUnauthenticatedSignInModal({
        sessionStatus: 'unauthenticated',
        isSignInModalOpen: true,
        pathname: '/',
      })
    ).toBe(false);
  });

  test('when the visitor is on the dedicated sign-in route, the in-app modal stays closed', () => {
    expect(
      shouldOpenUnauthenticatedSignInModal({
        sessionStatus: 'unauthenticated',
        isSignInModalOpen: false,
        pathname: '/auth/signin',
      })
    ).toBe(false);
  });
});

describe('shouldOpenUnauthenticatedSignInModalAfterSessionRefresh', () => {
  test('when a session refresh finds no user, the sign-in modal may open on the timer tick', () => {
    expect(
      shouldOpenUnauthenticatedSignInModalAfterSessionRefresh({
        hasSignedInUser: false,
        isSignInModalOpen: false,
        pathname: '/radio/desktop',
      })
    ).toBe(true);
  });

  test('when a session refresh finds a signed-in user, the timer does not open the modal', () => {
    expect(
      shouldOpenUnauthenticatedSignInModalAfterSessionRefresh({
        hasSignedInUser: true,
        isSignInModalOpen: false,
        pathname: '/radio/desktop',
      })
    ).toBe(false);
  });
});