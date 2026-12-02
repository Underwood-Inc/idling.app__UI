'use client';

import { COMMON_EN, type CommonEnCopy } from '$i18n-source/common.en';
import { resolveCatalogFromLl } from '@molecules/i18n/resolveEnCatalog';
import { useMemo } from 'react';
import { useIdlingLocale } from '../locale/IdlingLocaleProvider';

export function useCommonCopy(): CommonEnCopy {
  const { ll, localeId } = useIdlingLocale();
  return useMemo(
    () => resolveCatalogFromLl(COMMON_EN, ll.common as Record<string, unknown>),
    [ll, localeId]
  );
}