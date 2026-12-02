import { expect, test } from 'vitest';
import { mapIdlingSsoBridgeFields } from './mapIdlingSsoBridgeFields';

test('when /auth/me and OTP email agree on customerId, bridge fields are produced', () => {
  const mapped = mapIdlingSsoBridgeFields({
    me: { customerId: 'cust-42', displayName: 'Alex' },
    email: 'Alex@Example.com',
  });

  expect(mapped).toEqual({
    customerId: 'cust-42',
    email: 'alex@example.com',
    displayName: 'Alex',
  });
});

test('when /auth/me has no customer id, mapping returns null', () => {
  expect(
    mapIdlingSsoBridgeFields({
      me: { customerId: '', displayName: 'Ghost' },
      email: 'ghost@example.com',
    })
  ).toBeNull();
});