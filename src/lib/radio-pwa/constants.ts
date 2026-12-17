/** Standalone radio application (desktop shell + radio-only web surface). */
export const IDLING_RADIO_DESKTOP_APP_PATH = '/radio/desktop';

/** Installed radio PWA entry URL (manifest `start_url` — same document as desktop shell). */
export const IDLING_RADIO_PWA_START_PATH = IDLING_RADIO_DESKTOP_APP_PATH;

export const IDLING_RADIO_PWA_SHELL_HEADER = 'x-idling-radio-shell';

/** Set in standalone display mode so the server can render the radio-only shell. */
export const RADIO_PWA_CONTEXT_COOKIE_NAME = 'idling-radio-pwa';

export const RADIO_PWA_CONTEXT_COOKIE_VALUE = 'standalone';

export const RADIO_PWA_MANIFEST_HREF = '/idling-radio.webmanifest';

/** Matches manifest theme_color — dark chrome blends with the radio shell. */
export const RADIO_PWA_THEME_COLOR = '#0a0a0e';

export const RADIO_PWA_BACKGROUND_COLOR = '#0a0a0e';
