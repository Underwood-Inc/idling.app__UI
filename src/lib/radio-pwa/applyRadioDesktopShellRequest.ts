import { IDLING_RADIO_PWA_SHELL_HEADER } from './constants';

/** Request headers for the radio-only document shell (SSR + layout). */
export function applyRadioDesktopShellRequestHeaders(
  incoming: Headers
): Headers {
  const requestHeaders = new Headers(incoming);
  requestHeaders.set(IDLING_RADIO_PWA_SHELL_HEADER, '1');
  return requestHeaders;
}