'use client';

import { AUTH_EN, type AuthEnCopy } from '$i18n-source/auth.en';
import { resolveCatalogFromLl } from '@molecules/i18n/resolveEnCatalog';
import { useMemo } from 'react';
import { useIdlingLocale } from '../locale/IdlingLocaleProvider';

export function useAuthCopy(): AuthEnCopy {
  const { ll, localeId } = useIdlingLocale();
  return useMemo(
    () => resolveCatalogFromLl(AUTH_EN, ll.auth as Record<string, unknown>),
    [ll, localeId]
  );
}