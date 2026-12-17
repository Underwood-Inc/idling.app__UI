import {
  RADIO_PWA_CONTEXT_COOKIE_NAME,
  RADIO_PWA_CONTEXT_COOKIE_VALUE,
} from './constants';

/**
 * Inline in `<head>` before paint — sync cookie + DOM with display mode only.
 * Must stay aligned with {@link isStandalonePwa}; does not navigate (React owns that).
 */
export const RADIO_PWA_STANDALONE_BOOT_SCRIPT = `(function(){try{var s=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;var n=${JSON.stringify(RADIO_PWA_CONTEXT_COOKIE_NAME)};var v=${JSON.stringify(RADIO_PWA_CONTEXT_COOKIE_VALUE)};if(s){document.documentElement.dataset.radioPwa='standalone';document.cookie=n+'='+v+';path=/;max-age=31536000;SameSite=Lax';}else{delete document.documentElement.dataset.radioPwa;document.cookie=n+'=;path=/;max-age=0;SameSite=Lax';}}catch(e){}})();`;