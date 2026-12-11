import { buildRootSiteMetadata } from '@molecules/i18n/idlingMeta';
import { isRadioAppShellRequest } from '@lib/radio-pwa/isRadioAppShellRequest';
import { RADIO_PWA_MANIFEST_HREF, RADIO_PWA_THEME_COLOR } from '@lib/radio-pwa/constants';
import { RADIO_PWA_STANDALONE_BOOT_SCRIPT } from '@lib/radio-pwa/standaloneBootScript';
import { headers } from 'next/headers';
import { RadioPwaContextBootstrap } from './components/radio-pwa/RadioPwaContextBootstrap';
import { SiteRootChrome } from './components/layout/SiteRootChrome';
import { Metadata, Viewport } from 'next';
import React from 'react';
import './globals.css';
import '../css/mappy-cursors/cursors.css';

/** Static metadata — async `generateMetadata` + locale chunks blocked first byte on prod. */
export const metadata: Metadata = {
  ...buildRootSiteMetadata(),
  manifest: RADIO_PWA_MANIFEST_HREF,
};

export const viewport: Viewport = {
  themeColor: RADIO_PWA_THEME_COLOR,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headerList = await headers();
  const radioAppShell = isRadioAppShellRequest(headerList);

  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      {...(radioAppShell ? { 'data-radio-pwa': 'standalone' } : {})}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: RADIO_PWA_STANDALONE_BOOT_SCRIPT }} />
        <link rel="manifest" href={RADIO_PWA_MANIFEST_HREF} />
        <meta name="application-name" content="Idling Radio" />
        <meta name="apple-mobile-web-app-title" content="Idling Radio" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="theme-color" content={RADIO_PWA_THEME_COLOR} />
        {!radioAppShell ? (
          <script
            async
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1546133996920392"
            data-overlays="bottom"
            crossOrigin="anonymous"
          />
        ) : null}
      </head>
      <body suppressHydrationWarning>
        <RadioPwaContextBootstrap />
        <SiteRootChrome>{children}</SiteRootChrome>
      </body>
    </html>
  );
}