'use client';

import { isRadioShellAuxiliaryPath } from '@lib/radio-pwa/isRadioShellAuxiliaryPath';
import { isRadioShellClient } from '@lib/radio-pwa/isRadioShellClient';
import { resolveRadioShellEntryPath } from '@lib/radio-pwa/resolveRadioShellEntryPath';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Installed PWA and Tauri desktop stay on their shell entry URL (auth paths excepted). */
export function RadioPwaStandaloneRedirect() {
  const pathname = usePathname();

  useEffect(() => {
    if (!isRadioShellClient()) {
      return;
    }

    const entryPath = resolveRadioShellEntryPath();

    if (pathname === entryPath || isRadioShellAuxiliaryPath(pathname)) {
      return;
    }

    const target = `${entryPath}${window.location.search}${window.location.hash}`;
    window.location.replace(target);
  }, [pathname]);

  return null;
}
