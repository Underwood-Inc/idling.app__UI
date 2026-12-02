import { expect, test } from 'vitest';
import {
  parseSetCookieDomain,
  registrableDomainForHost,
  setCookieMatchesRequester,
} from './credentialProxy';

test('when a Set-Cookie targets localhost, it matches a localhost requester', () => {
  const cookie = 'auth_token=abc; Path=/; HttpOnly';
  expect(setCookieMatchesRequester(cookie, 'localhost')).toBe(true);
});

test('when Set-Cookie Domain is .idling.app, an idling.app host requester matches', () => {
  const cookie = 'auth_token=abc; Domain=.idling.app; Path=/; Secure';
  expect(parseSetCookieDomain(cookie)).toBe('.idling.app');
  expect(setCookieMatchesRequester(cookie, registrableDomainForHost('www.idling.app'))).toBe(
    true
  );
});

test('when Set-Cookie Domain is .other.dev, an idling.app requester does not match', () => {
  const cookie = 'auth_token=abc; Domain=.other.dev; Path=/';
  expect(setCookieMatchesRequester(cookie, registrableDomainForHost('idling.app'))).toBe(false);
});