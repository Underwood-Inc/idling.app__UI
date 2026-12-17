import { isStandalonePwa } from './isStandalonePwa';
import { isTauriWebviewClient } from './isTauriWebviewClient';

/**
 * True only for installed display-mode shells (PWA / iOS standalone / Tauri).
 * Stale `idling-radio-pwa` cookies in the mobile browser must not trigger shell redirects.
 */
export function isRadioShellClient(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  return isStandalonePwa() || isTauriWebviewClient();
}