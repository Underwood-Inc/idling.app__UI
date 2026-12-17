'use client';

import { createLogger } from '@lib/logging';
import { isTauriWebviewClient } from '@lib/radio-pwa/isTauriWebviewClient';
import { enforceOneServiceWorker } from '@lib/utils/service-worker-cleanup';
import { useEffect } from 'react';

// Create component-specific logger
const logger = createLogger({
  context: {
    component: 'ServiceWorkerRegistration',
    module: 'components/service-worker'
  },
  enabled: false
});

export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (isTauriWebviewClient()) {
      return;
    }

    if ('serviceWorker' in navigator) {
      // Skip service worker registration in development to avoid chunk loading issues
      const isDev = process.env.NODE_ENV !== 'production';
      if (isDev) {
        logger.debug('Skipping service worker registration in development');
        return;
      }
      const registerServiceWorker = async () => {
        try {
          logger.group('serviceWorkerRegistration');

          // Step 1: IMMEDIATE cleanup - enforce single service worker
          logger.debug('Enforcing single service worker');
          await enforceOneServiceWorker();

          // Step 2: Wait for the page to be fully loaded
          if (document.readyState !== 'complete') {
            await new Promise((resolve) => {
              window.addEventListener('load', resolve, { once: true });
            });
          }

          // Step 3: Final check before registration
          await enforceOneServiceWorker();

          // Step 4: Register service worker
          logger.debug('Registering new service worker');
          const registration = await navigator.serviceWorker.register(
            '/sw.js',
            {
              scope: '/',
              updateViaCache: 'none' // Prevent caching of the service worker itself
            }
          );

          logger.info('Service worker registration successful', {
            scope: registration.scope
          });

          // Step 5: Handle service worker updates (do not skip-wait mid-session — avoids
          // mobile reload loops during OTP entry and radio playback chunk mismatch).
          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing;
            if (newWorker) {
              logger.debug('New service worker found, installing');

              newWorker.addEventListener('statechange', () => {
                logger.debug('Service worker state changed', {
                  state: newWorker.state
                });

                if (newWorker.state === 'activated') {
                  logger.debug('New service worker activated');
                  setTimeout(() => enforceOneServiceWorker(), 1000);
                }
              });
            }
          });

          // Step 6: Listen for service worker messages
          navigator.serviceWorker.addEventListener('message', (event) => {
            if (event.data && event.data.type === 'SW_UPDATED') {
              logger.debug('Service worker updated', {
                version: event.data.version
              });
              // Optionally show user notification about update
            }
          });

          // Step 7: Handle service worker controller changes
          navigator.serviceWorker.addEventListener('controllerchange', () => {
            logger.debug('Service worker controller changed');
            // Enforce single service worker on controller change
            setTimeout(() => enforceOneServiceWorker(), 500);
          });

          // Step 8: Periodic duplicate SW cleanup
          const cleanupInterval = setInterval(
            async () => {
              await enforceOneServiceWorker();
            },
            5 * 60 * 1000
          ); // Every 5 minutes

          // Step 9: Cleanup on visibility change (when user returns to tab)
          const handleVisibilityChange = async () => {
            if (document.visibilityState === 'visible') {
              logger.debug(
                'Tab visible: checking for multiple service workers'
              );
              await enforceOneServiceWorker();
            }
          };

          document.addEventListener('visibilitychange', handleVisibilityChange);

          // Step 10: Cleanup on page focus (when user clicks on window)
          const handleFocus = async () => {
            logger.debug('Page focused: checking for multiple service workers');
            await enforceOneServiceWorker();
          };

          window.addEventListener('focus', handleFocus);

          // Close the logger group before returning cleanup function
          logger.groupEnd();

          // Cleanup all listeners on component unmount
          return () => {
            clearInterval(cleanupInterval);
            document.removeEventListener(
              'visibilitychange',
              handleVisibilityChange
            );
            window.removeEventListener('focus', handleFocus);
          };
        } catch (err) {
          logger.error('Service worker registration failed', err as Error);
          // Close the logger group in error case too
          logger.groupEnd();
        }
      };

      // Start registration process immediately
      registerServiceWorker();

      // Also run immediate cleanup on component mount
      enforceOneServiceWorker();
    }
  }, []);

  return null;
}
