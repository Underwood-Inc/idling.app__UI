'use client';

import { createLogger } from '@lib/logging';
import { isTauriWebviewClient } from '@lib/radio-pwa/isTauriWebviewClient';
import {
  evictSiteServiceWorkers,
  MOBILE_BROWSER_SW_EVICT_RELOAD_STORAGE_KEY,
  shouldRegisterSiteServiceWorker,
  shouldReloadAfterMobileBrowserSwEvict,
} from '@lib/radio-pwa/shouldRegisterSiteServiceWorker';
import { useEffect } from 'react';

const logger = createLogger({
  context: {
    component: 'ServiceWorkerRegistration',
    module: 'components/service-worker',
  },
  enabled: false,
});

/**
 * Registers `/sw.js` once after load. Shell navigation and cache hygiene are not
 * coupled here — the worker only accelerates static assets (see `public/sw.js`).
 */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (isTauriWebviewClient()) {
      return;
    }

    if (process.env.NODE_ENV !== 'production') {
      logger.debug('Skipping service worker registration in development');
      return;
    }

    if (!('serviceWorker' in navigator)) {
      return;
    }

    const onLoad = () => {
      if (!shouldRegisterSiteServiceWorker()) {
        const hadController = Boolean(navigator.serviceWorker.controller);
        void evictSiteServiceWorkers().then((count) => {
          if (count > 0) {
            logger.info('Unregistered legacy service workers on mobile browser tab', {
              count,
            });
          }

          if (
            !shouldReloadAfterMobileBrowserSwEvict({
              hadController,
              unregisteredCount: count,
            })
          ) {
            return;
          }

          try {
            if (localStorage.getItem(MOBILE_BROWSER_SW_EVICT_RELOAD_STORAGE_KEY)) {
              return;
            }
            localStorage.setItem(MOBILE_BROWSER_SW_EVICT_RELOAD_STORAGE_KEY, '1');
          } catch {
            return;
          }

          window.location.reload();
        });
        return;
      }

      void navigator.serviceWorker
        .register('/sw.js', {
          scope: '/',
          updateViaCache: 'none',
        })
        .then((registration) => {
          logger.info('Service worker registration successful', {
            scope: registration.scope,
          });
        })
        .catch((err: unknown) => {
          logger.error('Service worker registration failed', err as Error);
        });
    };

    if (document.readyState === 'complete') {
      onLoad();
      return;
    }

    window.addEventListener('load', onLoad, { once: true });
    return () => window.removeEventListener('load', onLoad);
  }, []);

  return null;
}