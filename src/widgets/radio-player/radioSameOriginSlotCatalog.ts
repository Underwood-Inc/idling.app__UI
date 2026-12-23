/**
 * Browsers cap same-host HTTP/1.1 connections (~6). Catalog probes must not
 * consume every slot — radio play/resolve always keeps headroom.
 */
export const RADIO_SAME_ORIGIN_CONNECTION_LIMIT = 6;

export const RADIO_USER_RESERVED_SAME_ORIGIN_SLOTS = 2;

export function radioBackgroundSameOriginSlotCap(): number {
  return RADIO_SAME_ORIGIN_CONNECTION_LIMIT - RADIO_USER_RESERVED_SAME_ORIGIN_SLOTS;
}

export function radioSameOriginPlaylistProxyPath(requestUrl: string): boolean {
  return requestUrl.startsWith('/api/radio/playlist');
}