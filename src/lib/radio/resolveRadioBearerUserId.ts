import { displayNameFromIdlingAuthMe } from '@lib/idling-sso/fetchIdlingAuthMe';
import { fetchIdlingAuthMeWithBearer } from '@lib/idling-sso/fetchIdlingAuthMeWithBearer';
import { fetchIdlingSsoBridgeWithBearer } from '@lib/idling-sso/fetchIdlingSsoBridgeWithBearer';
import { getAuthPgPool } from '@lib/idling-sso/authPgPool';
import {
  findLinkedIdlingSsoPostgresUser,
  linkIdlingSsoPostgresUser,
} from '@lib/idling-sso/linkIdlingSsoPostgresUser';

export interface ResolveRadioBearerUserIdInput {
  accessToken: string;
}

export type ResolveRadioBearerUserIdResult =
  | { ok: true; userId: number; customerId: string }
  | { ok: false; reason: 'invalid_token' | 'account_link_failed' };

export function readBearerTokenFromAuthorizationHeader(
  authorizationHeader: string | null
): string | null {
  if (!authorizationHeader) {
    return null;
  }
  const match = authorizationHeader.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();
  return token || null;
}

export async function resolveRadioBearerUserId({
  accessToken,
}: ResolveRadioBearerUserIdInput): Promise<ResolveRadioBearerUserIdResult> {
  const me = await fetchIdlingAuthMeWithBearer({ accessToken });
  const customerId = me?.customerId || me?.sub;
  if (!me || !customerId) {
    return { ok: false, reason: 'invalid_token' };
  }

  const pool = getAuthPgPool();
  const existing = await findLinkedIdlingSsoPostgresUser(pool, customerId);
  if (existing?.id) {
    const userId = Number.parseInt(existing.id, 10);
    if (Number.isFinite(userId) && userId > 0) {
      return { ok: true, userId, customerId };
    }
  }

  const bridge = await fetchIdlingSsoBridgeWithBearer({ accessToken });
  if (!bridge || bridge.customerId !== customerId) {
    return { ok: false, reason: 'account_link_failed' };
  }

  const displayName = displayNameFromIdlingAuthMe(me);
  const linked = await linkIdlingSsoPostgresUser({
    pool,
    email: bridge.email,
    customerId,
    displayName,
  });

  const userId = Number.parseInt(linked.id, 10);
  if (!Number.isFinite(userId) || userId <= 0) {
    return { ok: false, reason: 'account_link_failed' };
  }

  return { ok: true, userId, customerId };
}