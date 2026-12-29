'use client';

import { OceProvider } from '@lib/oce/OceProvider';
import { GlobalLoadingProvider } from '@lib/context/GlobalLoadingContext';
import { NavigationLoadingProvider } from '@lib/context/NavigationLoadingContext';
import { OverlayProvider } from '@lib/context/OverlayContext';
import { RadioPlayerProvider } from '@lib/context/RadioPlayerContext';
import { UserDataBatchProvider } from '@lib/context/UserDataBatchContext';
import { UserPreferencesProvider } from '@lib/context/UserPreferencesContext';
import { VisualizerModeProvider } from '@lib/context/VisualizerModeContext';
import { ClarityUserIdentifier, MicrosoftClarity } from '@lib/observability';
import { SessionProvider } from 'next-auth/react';
import { ToastViewport } from '@molecules/toast/ToastViewport';
import type { ReactNode } from 'react';
import type { SiteChromeSurface } from './siteChromeSurface';
import { AuthClientSessionGuard } from '../auth/AuthClientSessionGuard';
import { UnauthenticatedSignInModalScheduler } from '../auth/UnauthenticatedSignInModalScheduler';
import { AmbientStarfieldProvider } from '../ambient-background';
import { IdlingLocaleProvider } from '../locale/IdlingLocaleProvider';
import { RadioPlayerMountWrapper } from '../radio-player/RadioPlayerMountWrapper';
import { RadioPwaStandaloneRedirect } from '../radio-pwa/RadioPwaStandaloneRedirect';
import { RadioPwaStandaloneVisualizerBootstrap } from '../radio-pwa/RadioPwaStandaloneVisualizerBootstrap';
import { ServiceWorkerRegistration } from '../service-worker/ServiceWorkerRegistration';
import { AmbientBackgroundWrapper } from '../ui/ClientWrappers';
import { VisualizerModeGate } from '../visualizer-mode/VisualizerModeGate';

export interface SiteChromeProvidersProps {
  children: ReactNode;
  surface?: SiteChromeSurface;
}

export function SiteChromeProviders({
  children,
  surface = 'marketing-site',
}: SiteChromeProvidersProps) {
  const radioApp = surface === 'radio-app';

  return (
    <OceProvider>
    <AmbientStarfieldProvider>
      <AmbientBackgroundWrapper />
      {!radioApp ? <MicrosoftClarity /> : null}
      <SessionProvider refetchOnWindowFocus={false}>
        <AuthClientSessionGuard />
        {!radioApp ? <ClarityUserIdentifier /> : null}
        <IdlingLocaleProvider>
        <UserPreferencesProvider>
          <OverlayProvider>
            <UnauthenticatedSignInModalScheduler />
            <NavigationLoadingProvider>
              <GlobalLoadingProvider>
                <UserDataBatchProvider>
                  <RadioPlayerProvider>
                    <VisualizerModeProvider>
                      <RadioPwaStandaloneRedirect />
                      <RadioPwaStandaloneVisualizerBootstrap />
                      {children}
                      <div data-visualizer-layout>
                        <ServiceWorkerRegistration />
                      </div>
                      <RadioPlayerMountWrapper />
                      <VisualizerModeGate />
                    </VisualizerModeProvider>
                  </RadioPlayerProvider>
                </UserDataBatchProvider>
              </GlobalLoadingProvider>
            </NavigationLoadingProvider>
          </OverlayProvider>
        </UserPreferencesProvider>
        </IdlingLocaleProvider>
      </SessionProvider>
      <div id="overlay-portal"></div>
      <ToastViewport />
    </AmbientStarfieldProvider>
    </OceProvider>
  );
}