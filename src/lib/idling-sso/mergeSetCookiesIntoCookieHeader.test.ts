import { expect, test } from 'vitest';
import { mergeSetCookiesIntoCookieHeader } from './mergeSetCookiesIntoCookieHeader';

test('mergeSetCookiesIntoCookieHeader replaces auth_token and keeps refresh_token', () => {
  const merged = mergeSetCookiesIntoCookieHeader('refresh_token=rt; other=1', [
    'auth_token=new-access; Domain=.idling.app; Path=/; HttpOnly',
  ]);

  expect(merged).toContain('refresh_token=rt');
  expect(merged).toContain('auth_token=new-access');
  expect(merged).toContain('other=1');
});