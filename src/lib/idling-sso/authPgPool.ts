import { Pool } from 'pg';

let authPgPool: Pool | null = null;

/** Shared Postgres pool for idling-sso account linking (radio bearer gate). */
export function getAuthPgPool(): Pool {
  if (!authPgPool) {
    authPgPool = new Pool({
      host: process.env.POSTGRES_HOST,
      user: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: process.env.POSTGRES_DB,
      max: 20,
      idleTimeoutMillis: 20000,
      connectionTimeoutMillis: 10000,
      port: Number(process.env.POSTGRES_PORT) || 5432,
      ssl:
        process.env.NODE_ENV === 'production'
          ? { rejectUnauthorized: false }
          : false,
    });
  }
  return authPgPool;
}