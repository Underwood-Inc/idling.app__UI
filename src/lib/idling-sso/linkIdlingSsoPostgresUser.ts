import type { AdapterAccount, AdapterUser } from '@auth/core/adapters';
import type { Pool } from 'pg';
import { IDLING_SSO_PROVIDER_ID, type IdlingSsoBridgeUser } from './types';

export interface LinkIdlingSsoPostgresUserInput {
  pool: Pool;
  email: string;
  customerId: string;
  displayName: string | null;
}

function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

export async function findLinkedIdlingSsoPostgresUser(
  pool: Pool,
  customerId: string
): Promise<IdlingSsoBridgeUser | null> {
  const sql = `
    SELECT u.id, u.name, u.email, a."providerAccountId"
    FROM users u
    JOIN accounts a ON u.id = a."userId"
    WHERE a.provider = $1 AND a."providerAccountId" = $2
    LIMIT 1`;
  const result = await pool.query(sql, [IDLING_SSO_PROVIDER_ID, customerId]);
  if (result.rowCount === 0) {
    return null;
  }
  const row = result.rows[0];
  return {
    id: String(row.id),
    email: row.email,
    name: row.name ?? null,
    providerAccountId: String(row.providerAccountId),
  };
}

async function ensureIdlingAccountLink(
  pool: Pool,
  userId: string,
  customerId: string
): Promise<void> {
  const existing = await pool.query(
    `SELECT id FROM accounts WHERE provider = $1 AND "providerAccountId" = $2`,
    [IDLING_SSO_PROVIDER_ID, customerId]
  );
  if (existing.rowCount !== 0) {
    return;
  }

  const account: Omit<AdapterAccount, 'userId'> & { userId: string } = {
    userId,
    type: 'oidc',
    provider: IDLING_SSO_PROVIDER_ID,
    providerAccountId: customerId,
  };

  await pool.query(
    `INSERT INTO accounts ("userId", provider, type, "providerAccountId")
     VALUES ($1, $2, $3, $4)`,
    [account.userId, account.provider, account.type, account.providerAccountId]
  );
}

async function createUserWithIdlingAccount(
  pool: Pool,
  email: string,
  displayName: string | null,
  customerId: string
): Promise<IdlingSsoBridgeUser> {
  const insertSql = `
    INSERT INTO users (name, email, "emailVerified", image, profile_public, created_at)
    VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
    RETURNING id, name, email`;
  const insert = await pool.query(insertSql, [
    displayName,
    email,
    new Date(),
    null,
    true,
  ]);
  const row = insert.rows[0];
  await ensureIdlingAccountLink(pool, String(row.id), customerId);
  return {
    id: String(row.id),
    email: row.email,
    name: row.name ?? null,
    providerAccountId: customerId,
  };
}

export async function linkIdlingSsoPostgresUser({
  pool,
  email,
  customerId,
  displayName,
}: LinkIdlingSsoPostgresUserInput): Promise<IdlingSsoBridgeUser> {
  const emailNorm = normalizeEmail(email);

  const byAccount = await findLinkedIdlingSsoPostgresUser(pool, customerId);
  if (byAccount) {
    return byAccount;
  }

  const byEmail = await pool.query(
    `SELECT id, name, email FROM users WHERE email = $1 LIMIT 1`,
    [emailNorm]
  );

  if (byEmail.rowCount !== 0) {
    const row = byEmail.rows[0];
    const userId = String(row.id);
    await ensureIdlingAccountLink(pool, userId, customerId);
    if (displayName && row.name !== displayName) {
      await pool.query(`UPDATE users SET name = $2 WHERE id = $1`, [
        userId,
        displayName,
      ]);
    }
    return {
      id: userId,
      email: row.email,
      name: displayName ?? row.name ?? null,
      providerAccountId: customerId,
    };
  }

  return createUserWithIdlingAccount(pool, emailNorm, displayName, customerId);
}

export function toAdapterUser(bridge: IdlingSsoBridgeUser): AdapterUser {
  return {
    id: bridge.id,
    email: bridge.email,
    name: bridge.name,
    emailVerified: null,
    image: null,
  };
}