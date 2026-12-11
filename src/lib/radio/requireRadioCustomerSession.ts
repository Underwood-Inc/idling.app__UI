import { auth } from '@lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import {
  readBearerTokenFromAuthorizationHeader,
  resolveRadioBearerUserId,
} from './resolveRadioBearerUserId';

export type RadioCustomerSession =
  | { ok: true; userId: number }
  | { ok: false; response: NextResponse };

function parseUserId(raw: string | undefined): number | null {
  if (!raw) {
    return null;
  }
  const userId = Number.parseInt(raw, 10);
  return Number.isFinite(userId) && userId > 0 ? userId : null;
}

function authRequiredResponse(code: 'AUTH_REQUIRED' | 'ACCOUNT_LINK_REQUIRED'): NextResponse {
  return NextResponse.json(
    {
      error: 'Authentication required',
      code,
      requiresReauth: true,
    },
    { status: 401 }
  );
}

async function sessionFromNextAuth(): Promise<number | null> {
  const session = await auth();
  return parseUserId(session?.user?.id);
}

interface BearerSessionAttempt {
  userId: number | null;
  bearerFailure: 'invalid_token' | 'account_link_failed' | null;
}

async function sessionFromBearer(request: NextRequest): Promise<BearerSessionAttempt> {
  const token = readBearerTokenFromAuthorizationHeader(request.headers.get('authorization'));
  if (!token) {
    return { userId: null, bearerFailure: null };
  }

  const resolved = await resolveRadioBearerUserId({ accessToken: token });
  if (resolved.ok) {
    return { userId: resolved.userId, bearerFailure: null };
  }
  return { userId: null, bearerFailure: resolved.reason };
}

/**
 * Radio API gate: NextAuth (browser/PWA) or Bearer org token (desktop/native).
 */
export async function requireRadioCustomerSession(
  request?: NextRequest
): Promise<RadioCustomerSession> {
  const bearerAttempt = request ? await sessionFromBearer(request) : { userId: null, bearerFailure: null };
  if (bearerAttempt.userId) {
    return { ok: true, userId: bearerAttempt.userId };
  }

  const nextAuthUserId = await sessionFromNextAuth();
  if (nextAuthUserId) {
    return { ok: true, userId: nextAuthUserId };
  }

  if (bearerAttempt.bearerFailure === 'account_link_failed') {
    return { ok: false, response: authRequiredResponse('ACCOUNT_LINK_REQUIRED') };
  }
  if (bearerAttempt.bearerFailure === 'invalid_token') {
    return { ok: false, response: authRequiredResponse('AUTH_REQUIRED') };
  }

  return { ok: false, response: authRequiredResponse('AUTH_REQUIRED') };
}