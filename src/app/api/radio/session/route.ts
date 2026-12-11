import { displayNameFromIdlingAuthMe } from '@lib/idling-sso/fetchIdlingAuthMe';
import { fetchIdlingAuthMeWithBearer } from '@lib/idling-sso/fetchIdlingAuthMeWithBearer';
import { requireRadioCustomerSession } from '@lib/radio/requireRadioCustomerSession';
import {
  readBearerTokenFromAuthorizationHeader,
  resolveRadioBearerUserId,
} from '@lib/radio/resolveRadioBearerUserId';
import { withRateLimit } from '@lib/middleware/withRateLimit';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export interface RadioSessionResponse {
  userId: number;
  customerId: string;
  displayName: string | null;
}

async function getHandler(request: NextRequest) {
  const gate = await requireRadioCustomerSession(request);
  if (!gate.ok) {
    return gate.response;
  }

  const token = readBearerTokenFromAuthorizationHeader(request.headers.get('authorization'));
  let customerId = '';
  let displayName: string | null = null;

  if (token) {
    const resolved = await resolveRadioBearerUserId({ accessToken: token });
    if (resolved.ok) {
      customerId = resolved.customerId;
    }
    const me = await fetchIdlingAuthMeWithBearer({ accessToken: token });
    if (me) {
      customerId = customerId || me.customerId || me.sub || '';
      displayName = displayNameFromIdlingAuthMe(me);
    }
  }

  const body: RadioSessionResponse = {
    userId: gate.userId,
    customerId,
    displayName,
  };

  return NextResponse.json(body);
}

export const GET = withRateLimit(getHandler);