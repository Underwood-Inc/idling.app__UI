import Credentials from 'next-auth/providers/credentials';
import type { Pool } from 'pg';
import type { User } from 'next-auth';
import {
  displayNameFromIdlingAuthMe,
  fetchIdlingAuthMe,
} from './fetchIdlingAuthMe';
import {
  linkIdlingSsoPostgresUser,
  toAdapterUser,
} from './linkIdlingSsoPostgresUser';
import { IDLING_SSO_PROVIDER_ID, type IdlingSsoCredentialsInput } from './types';
import type { UserWithProviderAccountId } from '../../auth.config';

export interface CreateIdlingSsoCredentialsProviderInput {
  pool: Pool;
}

function parseCredentials(
  raw: Partial<Record<string, unknown>> | undefined
): IdlingSsoCredentialsInput | null {
  const email = typeof raw?.email === 'string' ? raw.email.trim() : '';
  const customerId =
    typeof raw?.customerId === 'string' ? raw.customerId.trim() : '';
  if (!email || !customerId) {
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
      const me = await fetchIdlingAuthMe({ cookieHeader });
      if (!me) {
        return null;
      }

      const sessionCustomerId = me.customerId || me.sub;
      if (!sessionCustomerId || sessionCustomerId !== parsed.customerId) {
        return null;
      }

      const displayName = displayNameFromIdlingAuthMe(me);
      const bridge = await linkIdlingSsoPostgresUser({
        pool,
        email: parsed.email,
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