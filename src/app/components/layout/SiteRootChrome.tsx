import { isRadioAppShellRequest } from '@lib/radio-pwa/isRadioAppShellRequest';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';
import { RadioPwaShellBody } from '../radio-pwa/RadioPwaShellBody';
import { SiteChromeProviders } from '../site-chrome/SiteChromeProviders';
import { SiteChromeShell } from '../site-chrome/SiteChromeShell';

export interface SiteRootChromeProps {
  children: ReactNode;
}

/** Picks full site chrome vs lean radio app chrome from the edge-injected shell header. */
export async function SiteRootChrome({ children }: SiteRootChromeProps) {
  const headerList = await headers();
  const radioAppShell = isRadioAppShellRequest(headerList);
  const surface = radioAppShell ? 'radio-app' : 'marketing-site';

  return (
    <SiteChromeProviders surface={surface}>
      {radioAppShell ? (
        <RadioPwaShellBody>{children}</RadioPwaShellBody>
      ) : (
        <SiteChromeShell>{children}</SiteChromeShell>
      )}
    </SiteChromeProviders>
  );
}