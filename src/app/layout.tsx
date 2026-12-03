import { buildRootSiteMetadata } from '@molecules/i18n/idlingMeta';
import { RADIO_PWA_MANIFEST_HREF, RADIO_PWA_THEME_COLOR } from '@lib/radio-pwa/constants';
import { RadioPwaContextBootstrap } from './components/radio-pwa/RadioPwaContextBootstrap';
import { SiteChromeProviders } from './components/site-chrome/SiteChromeProviders';
import { SiteChromeShell } from './components/site-chrome/SiteChromeShell';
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <link rel="manifest" href={RADIO_PWA_MANIFEST_HREF} />
        <meta name="application-name" content="Idling Radio" />
        <meta name="apple-mobile-web-app-title" content="Idling Radio" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="theme-color" content={RADIO_PWA_THEME_COLOR} />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1546133996920392"
          data-overlays="bottom"
          crossOrigin="anonymous"
        />
      </head>
      <body suppressHydrationWarning>
        <RadioPwaContextBootstrap />
        <SiteChromeProviders>
          <SiteChromeShell>{children}</SiteChromeShell>
        </SiteChromeProviders>
      </body>
    </html>
  );
}