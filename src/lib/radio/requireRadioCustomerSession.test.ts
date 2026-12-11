import { describe, expect, test, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@lib/auth', () => ({
  auth: vi.fn(),
}));

vi.mock('./resolveRadioBearerUserId', () => ({
  readBearerTokenFromAuthorizationHeader: vi.fn(),
  resolveRadioBearerUserId: vi.fn(),
}));

import { auth } from '@lib/auth';
import {
  readBearerTokenFromAuthorizationHeader,
  resolveRadioBearerUserId,
} from './resolveRadioBearerUserId';
import { requireRadioCustomerSession } from './requireRadioCustomerSession';

describe('requireRadioCustomerSession', () => {
  beforeEach(() => {
    vi.mocked(auth).mockReset();
    vi.mocked(readBearerTokenFromAuthorizationHeader).mockReset();
    vi.mocked(resolveRadioBearerUserId).mockReset();
  });

  test('when Bearer resolves to a Postgres user, returns userId without NextAuth', async () => {
    vi.mocked(readBearerTokenFromAuthorizationHeader).mockReturnValue('token');
    vi.mocked(resolveRadioBearerUserId).mockResolvedValue({
      ok: true,
      userId: 7,
      customerId: 'cust_1',
    });
    vi.mocked(auth).mockResolvedValue(null);

    const request = new NextRequest('https://idling.app/api/radio/session', {
      headers: { authorization: 'Bearer token' },
    });

    const result = await requireRadioCustomerSession(request);
    expect(result).toEqual({ ok: true, userId: 7 });
  });

  test('when only NextAuth session exists, returns userId for browser clients', async () => {
    vi.mocked(readBearerTokenFromAuthorizationHeader).mockReturnValue(null);
    vi.mocked(auth).mockResolvedValue({ user: { id: '12' } } as Awaited<ReturnType<typeof auth>>);

    const result = await requireRadioCustomerSession();
    expect(result).toEqual({ ok: true, userId: 12 });
  });

  test('when Bearer is invalid, responds AUTH_REQUIRED', async () => {
    vi.mocked(readBearerTokenFromAuthorizationHeader).mockReturnValue('bad');
    vi.mocked(resolveRadioBearerUserId).mockResolvedValue({
      ok: false,
      reason: 'invalid_token',
    });
    vi.mocked(auth).mockResolvedValue(null);

    const request = new NextRequest('https://idling.app/api/radio/session', {
      headers: { authorization: 'Bearer bad' },
    });

    const result = await requireRadioCustomerSession(request);
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.response.status).toBe(401);
    const body = await result.response.json();
    expect(body.code).toBe('AUTH_REQUIRED');
  });
});