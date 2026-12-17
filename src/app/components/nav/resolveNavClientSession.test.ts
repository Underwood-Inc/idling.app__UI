import type { Session } from 'next-auth';
import { describe, expect, test } from 'vitest';
import { resolveNavClientSession } from './resolveNavClientSession';

const signedIn: Session = {
  expires: '2099-01-01',
  user: { id: '42', name: 'Test' },
};

describe('resolveNavClientSession', () => {
  test('loading uses SSR session for first paint', () => {
    expect(
      resolveNavClientSession({
        status: 'loading',
        session: null,
        initialSession: signedIn,
      })
    ).toEqual(signedIn);
  });

  test('authenticated prefers live client session after OTP sign-in', () => {
    const live: Session = {
      expires: '2099-01-01',
      user: { id: '99', name: 'Live' },
    };
    expect(
      resolveNavClientSession({
        status: 'authenticated',
        session: live,
        initialSession: null,
      })
    ).toEqual(live);
  });

  test('unauthenticated clears SSR session after sign-out', () => {
    expect(
      resolveNavClientSession({
        status: 'unauthenticated',
        session: null,
        initialSession: signedIn,
      })
    ).toBeNull();
  });
});