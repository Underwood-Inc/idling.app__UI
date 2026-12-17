import { isStandalonePwa } from './isStandalonePwa';
import {
  buildClearRadioPwaContextCookieAttribute,
  buildRadioPwaContextCookieAttribute,
} from './radioPwaContextCookie';

function writeDocumentCookie(attribute: string): void {
  if (typeof document === 'undefined') {
    return;
  }

  try {
    document.cookie = attribute;
  } catch {
    // Cookie writes must not block shell bootstrap.
  }
}

export function setRadioPwaContextClientCookie(): void {
  writeDocumentCookie(buildRadioPwaContextCookieAttribute());
}

export function clearRadioPwaContextClientCookie(): void {
  writeDocumentCookie(buildClearRadioPwaContextCookieAttribute());
}

/**
 * Sync PWA context cookie + `data-radio-pwa` with display mode only.
 * Navigation enforcement lives in {@link RadioPwaStandaloneRedirect} (one owner).
 */
export function applyRadioPwaClientSession(): void {
  if (typeof document === 'undefined') {
    return;
  }

  if (isStandalonePwa()) {
    document.documentElement.dataset.radioPwa = 'standalone';
    setRadioPwaContextClientCookie();
    return;
  }

  delete document.documentElement.dataset.radioPwa;
  clearRadioPwaContextClientCookie();
}