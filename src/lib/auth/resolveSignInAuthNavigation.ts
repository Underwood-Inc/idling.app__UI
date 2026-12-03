import { NAV_PATHS } from '@lib/routes';

export type SignInAuthNavigationMode = 'page' | 'modal';

export interface ResolveSignInAuthNavigationInput {
  mode: SignInAuthNavigationMode;
  redirectTo?: string;
  fallbackPath?: string;
}

export interface SignInAuthNavigationResult {
  shouldNavigate: boolean;
  targetPath: string | null;
  shouldRefreshSession: boolean;
}

export function resolveSignInAuthNavigation({
  mode,
  redirectTo,
  fallbackPath = NAV_PATHS.ROOT,
}: ResolveSignInAuthNavigationInput): SignInAuthNavigationResult {
  if (mode === 'modal') {
    return {
      shouldNavigate: false,
      targetPath: null,
      shouldRefreshSession: true,
    };
  }

  return {
    shouldNavigate: true,
    targetPath: redirectTo || fallbackPath,
    shouldRefreshSession: true,
  };
}