import Credentials from 'next-auth/providers/credentials';
import type { Pool } from 'pg';
import type { User } from 'next-auth';
import { displayNameFromIdlingAuthMe } from './fetchIdlingAuthMe';
import {
  fetchIdlingSsoBridgeEmailWithSession,
  resolveIdlingSsoServerSession,
} from './resolveIdlingSsoServerSession';
import {
  findLinkedIdlingSsoPostgresUser,
  linkIdlingSsoPostgresUser,
  toAdapterUser,
} from './linkIdlingSsoPostgresUser';
import { IDLING_SSO_PROVIDER_ID, type IdlingSsoCredentialsInput } from './types';
import type { UserWithProviderAccountId } from '../../auth.config';

export interface CreateIdlingSsoCredentialsProviderInput {
  pool: Pool;
}

export interface ResolveIdlingSsoBridgeEmailInput {
  pool: Pool;
  cookieHeader: string | null | undefined;
  customerId: string;
  credentialEmail: string;
}

export async function resolveIdlingSsoBridgeEmail({
  pool,
  cookieHeader,
  customerId,
  credentialEmail,
}: ResolveIdlingSsoBridgeEmailInput): Promise<string | null> {
  if (credentialEmail) {
    return credentialEmail;
  }

  const linked = await findLinkedIdlingSsoPostgresUser(pool, customerId);
  if (linked?.email) {
    return linked.email;
  }

  const bridge = await fetchIdlingSsoBridgeEmailWithSession({ cookieHeader });
  if (!bridge || bridge.customerId !== customerId) {
    return null;
  }

  return bridge.email;
}

function parseCredentials(
  raw: Partial<Record<string, unknown>> | undefined
): IdlingSsoCredentialsInput | null {
  const email = typeof raw?.email === 'string' ? raw.email.trim() : '';
  const customerId =
    typeof raw?.customerId === 'string' ? raw.customerId.trim() : '';
  if (!customerId) {
    return null;
  }
  return { email, customerId };
}

export function createIdlingSsoCredentialsProvider({
  pool,
}: CreateIdlingSsoCredentialsProviderInput) {
  return Credentials({
    id: IDLING_SSO_PROVIDER_ID,
    name: 'Idling Account',
    credentials: {
      email: { label: 'Email', type: 'email' },
      customerId: { label: 'Customer ID', type: 'text' },
    },
    async authorize(credentials, request) {
      const parsed = parseCredentials(credentials);
      if (!parsed) {
        return null;
      }

      const cookieHeader = request?.headers?.get('cookie');
      const session = await resolveIdlingSsoServerSession({ cookieHeader });
      if (!session) {
        return null;
      }

      const me = session.me;
      const sessionCustomerId = me.customerId || me.sub;
      if (!sessionCustomerId || sessionCustomerId !== parsed.customerId) {
        return null;
      }

      const bridgeEmail = await resolveIdlingSsoBridgeEmail({
        pool,
        cookieHeader: session.cookieHeader,
        customerId: parsed.customerId,
        credentialEmail: parsed.email,
      });
      if (!bridgeEmail) {
        return null;
      }

      const displayName = displayNameFromIdlingAuthMe(me);
      const bridge = await linkIdlingSsoPostgresUser({
        pool,
        email: bridgeEmail,
        customerId: parsed.customerId,
        displayName,
      });

      const adapterUser = toAdapterUser(bridge);
      const user: UserWithProviderAccountId = {
        ...adapterUser,
        providerAccountId: parsed.customerId,
      };

      return user as User;
    },
  });
}