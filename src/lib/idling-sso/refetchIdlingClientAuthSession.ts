import type { Session } from 'next-auth';

export interface RefetchIdlingClientAuthSessionInput {
  /** NextAuth `useSession().update` — refetches JWT/session for React subscribers only. */
  readonly update: () => Promise<Session | null | undefined>;
}

/**
 * After `signIn(..., { redirect: false })`, notify `useSession()` subscribers (radio chrome,
 * account menu, sync hooks) without `router.refresh()` or `location.reload()`.
 */
export async function refetchIdlingClientAuthSession(
  input: RefetchIdlingClientAuthSessionInput
): Promise<Session | null | undefined> {
  return input.update();
}