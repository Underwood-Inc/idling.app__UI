import { describe, expect, test } from 'vitest';
import {
  hasBearerAuthorizationHeader,
  isRadioBearerApiPath,
} from './isRadioBearerApiPath';

describe('isRadioBearerApiPath', () => {
  test('when pathname is a radio API route, bearer desktop access is allowed at proxy', () => {
    expect(isRadioBearerApiPath('/api/radio/session')).toBe(true);
    expect(isRadioBearerApiPath('/api/radio/favorites/songs')).toBe(true);
    expect(isRadioBearerApiPath('/api/user/radio-playback')).toBe(true);
  });

  test('when pathname is outside radio APIs, proxy still requires NextAuth session', () => {
    expect(isRadioBearerApiPath('/api/admin/users')).toBe(false);
  });
});

describe('hasBearerAuthorizationHeader', () => {
  test('when Authorization is Bearer, radio proxy passthrough can apply', () => {
    expect(hasBearerAuthorizationHeader('Bearer ey.test')).toBe(true);
  });

  test('when Authorization is missing, proxy requires NextAuth session', () => {
    expect(hasBearerAuthorizationHeader(null)).toBe(false);
  });
});