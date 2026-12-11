import {
  RADIO_PWA_CONTEXT_COOKIE_NAME,
  RADIO_PWA_CONTEXT_COOKIE_VALUE,
} from './constants';
import { isStandalonePwa } from './isStandalonePwa';

/** Installed PWA, Tauri desktop shell, or explicit radio context cookie. */
export function isRadioShellClient(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  if (isStandalonePwa()) {
    return true;
  }

  if ('__TAURI_INTERNALS__' in window) {
    return true;
  }

  const needle = `${RADIO_PWA_CONTEXT_COOKIE_NAME}=${RADIO_PWA_CONTEXT_COOKIE_VALUE}`;
  return document.cookie.split(';').some((part) => part.trim().startsWith(needle));
}