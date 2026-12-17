import { isStandalonePwa } from './isStandalonePwa';
import { isTauriWebviewClient } from './isTauriWebviewClient';

/** One-time reload after evicting a controlling worker on a mobile browser tab (legacy SW cannot release mid-session). */
export const MOBILE_BROWSER_SW_EVICT_RELOAD_STORAGE_KEY =
  'idling-mobile-browser-sw-evict-reload-v1';

export interface ShouldReloadAfterMobileBrowserSwEvictInput {
  readonly hadController: boolean;
  readonly unregisteredCount: number;
}

export function shouldReloadAfterMobileBrowserSwEvict(
  input: ShouldReloadAfterMobileBrowserSwEvictInput
): boolean {
  return input.hadController || input.unregisteredCount > 0;
}

/** Mobile browser tabs keep a legacy aggressive worker from pre-#415 deploys; evict instead of registering. */
export function shouldRegisterSiteServiceWorker(): boolean {
  if (typeof navigator === 'undefined') {
    return false;
  }

  if (isTauriWebviewClient() || isStandalonePwa()) {
    return true;
  }

  return !/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

export async function evictSiteServiceWorkers(): Promise<number> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return 0;
  }

  const registrations = await navigator.serviceWorker.getRegistrations();
  const results = await Promise.all(
    registrations.map(async (registration) => {
      try {
        return (await registration.unregister()) ? 1 : 0;
      } catch {
        return 0;
      }
    })
  );

  return results.reduce<number>((sum, value) => sum + value, 0);
}