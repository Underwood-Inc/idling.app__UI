'use client';

import { IDLING_RADIO_PWA_START_PATH } from '@lib/radio-pwa/constants';
import { isRadioShellClient } from '@lib/radio-pwa/isRadioShellClient';
import { shouldHardNavigateToRadioShellStart } from '@lib/radio-pwa/radioPwaNavigationPolicy';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Sole owner of installed-shell hard navigations to the manifest start URL. */
export function RadioPwaStandaloneRedirect() {
  const pathname = usePathname();

  useEffect(() => {
    if (!isRadioShellClient()) {
      return;
    }

    if (!shouldHardNavigateToRadioShellStart(pathname)) {
      return;
    }

    const target = `${IDLING_RADIO_PWA_START_PATH}${window.location.search}${window.location.hash}`;
    window.location.replace(target);
  }, [pathname]);

  return null;
}