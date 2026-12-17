import type { Session } from 'next-auth';

export interface ResolveNavClientSessionInput {
  readonly status: 'loading' | 'authenticated' | 'unauthenticated';
  readonly session: Session | null | undefined;
  readonly initialSession: Session | null | undefined;
}

/**
 * SSR session from `auth()` is truth on first paint; after hydration,
 * NextAuth client status wins so modal OTP sign-in updates chrome without RSC refresh.
 */
export function resolveNavClientSession(
  input: ResolveNavClientSessionInput
): Session | null {
  if (input.status === 'authenticated') {
    return input.session ?? null;
  }
  if (input.status === 'unauthenticated') {
    return null;
  }
  return input.initialSession ?? input.session ?? null;
}

export interface NavClientSessionHasUserInput {
  readonly session: Session | null;
}

export function navClientSessionHasUser(
  input: NavClientSessionHasUserInput
): boolean {
  return Boolean(input.session?.user);
}